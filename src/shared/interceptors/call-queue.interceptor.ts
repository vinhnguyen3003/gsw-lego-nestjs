import { createHash } from 'crypto';
import {
  AuditService,
  ErrorLog,
  RedisService,
  objectHelper,
} from 'mvc-common-toolkit';
import {
  Observable,
  TimeoutError,
  catchError,
  finalize,
  throwError,
  timeout,
} from 'rxjs';

import {
  CallHandler,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
  NestInterceptor,
  SetMetadata,
  UseInterceptors,
  applyDecorators,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';

import {
  APP_ACTION,
  CALL_QUEUE_EXPIRATION_SECS,
  DEFAULT_MAX_CONCURRENT_CALL,
  ENV_KEY,
  HEADER_KEY,
  INJECTION_TOKEN,
  METADATA_KEY,
  USER_SPAM_LIMIT_BEFORE_BAN,
} from '@shared/constants';

export const MaxConcurrencyCall = (maxConcurrency: number) =>
  SetMetadata(METADATA_KEY.MAX_CONCURRENCY_CALL, maxConcurrency);

@Injectable()
export class CallQueueInterceptor implements NestInterceptor {
  protected logger = new Logger(CallQueueInterceptor.name);

  constructor(
    protected reflector: Reflector,
    protected configService: ConfigService,
    @Inject(INJECTION_TOKEN.AUDIT_SERVICE)
    protected auditService: AuditService,

    // Using redis makes it easier to manage concurrency across multiple instances
    @Inject(INJECTION_TOKEN.REDIS_SERVICE)
    protected cacheEngine: RedisService,
  ) {}

  public async intercept(
    ctx: ExecutionContext,
    next: CallHandler<any>,
  ): Promise<Observable<any>> {
    const appName = this.configService.get(
      ENV_KEY.SERVICE_NAME,
      'lego_backend',
    );
    const httpReq: any = ctx.switchToHttp().getRequest();
    const logId = httpReq.headers[HEADER_KEY.LOG_ID];
    const userIP =
      httpReq.ip ||
      httpReq.headers['x-forwarded-for']?.split(',').shift() ||
      httpReq.connection?.remoteAddress ||
      'unknown_ip';

    const method = httpReq.method;
    const user = httpReq.activeUser || httpReq.user || { id: userIP };

    const reqUrl = httpReq.path;
    const userId = user.id;

    const routeIdentifier = `${appName}:${userId}:${method}:${reqUrl}`;
    const userBanCacheKey = `${appName}:user-spam-api-ban:${userId}`;
    const isUserBanned = await this.cacheEngine.getNumber(userBanCacheKey);
    if (isUserBanned > 0) {
      this.logger.warn(
        `user ${user.id} is banned for excessive API calls. Path: ${routeIdentifier}`,
      );

      return throwError(() => new ForbiddenException('User is banned!'));
    }

    const cacheKey = createHash('sha1').update(routeIdentifier).digest('hex');

    const maxConcurrencyCall =
      this.reflector.get(METADATA_KEY.MAX_CONCURRENCY_CALL, ctx.getHandler()) ||
      DEFAULT_MAX_CONCURRENT_CALL;

    const newValue = await this.cacheEngine.incrBy(cacheKey, 1, {
      // Resets TTL for every incr/decr
      policy: undefined,
      value: CALL_QUEUE_EXPIRATION_SECS,
    });
    if (newValue > maxConcurrencyCall) {
      this.logger.warn(
        `user ${user.id} exceeded concurrency limit for path ${routeIdentifier}`,
      );
      this.auditService.emitLog(
        new ErrorLog({
          logId,
          userId: user.id,
          message: `user ${user.id} exceeded concurrency limit for path ${routeIdentifier}`,
          action: APP_ACTION.API_CALL,
        }),
      );

      await this.cacheEngine.decrBy(cacheKey, 1);
      const newBanCacheKey = await this.cacheEngine.incrBy(userBanCacheKey, 1, {
        policy: undefined,
        value: 5 * 60,
      });

      if (newBanCacheKey >= USER_SPAM_LIMIT_BEFORE_BAN) {
        this.logger.warn(
          `user ${user.id} is banned for 5 minutes due to excessive API calls`,
        );
        this.auditService.emitLog(
          new ErrorLog({
            logId,
            userId: user.id,
            message: `user ${user.id} is banned for 5 minutes due to excessive API calls`,
            action: APP_ACTION.API_CALL,
          }),
        );
      }

      return throwError(
        () => new ForbiddenException('Max concurrency call reached!'),
      );
    }

    return next.handle().pipe(
      timeout(60 * 3 * 1000),
      catchError((err) => {
        if (err instanceof TimeoutError) {
          this.logger.error(
            `Timeout error for user ${user.id}. Path: ${cacheKey}`,
          );
          this.auditService.emitLog(
            new ErrorLog({
              logId,
              userId: user.id,
              message: `Timeout error for user ${user.id}`,
              action: APP_ACTION.API_CALL,
              metadata: {
                routeIdentifier,
              },
            }),
          );
        }
        // Perform any additional error handling if necessary
        return throwError(() => err);
      }),
      finalize(() => this.cacheEngine.decrBy(cacheKey, 1)),
    );
  }
}

export function UseCallQueue(maxConcurrency = 1) {
  return applyDecorators(
    MaxConcurrencyCall(maxConcurrency),
    UseInterceptors(CallQueueInterceptor),
  );
}
