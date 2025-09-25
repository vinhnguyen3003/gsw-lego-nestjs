import { createHash } from 'crypto';
import {
  AuditService,
  ErrorLog,
  RedisService,
  scripts,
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
  CALL_QUEUE_SAFE_THRESHOLD,
  DEFAULT_MAX_CONCURRENT_CALL,
  ENV_KEY,
  HEADER_KEY,
  INJECTION_TOKEN,
  METADATA_KEY,
  SPAM_BAN_EXPIRAION_SECS,
  USER_SPAM_LIMIT_BEFORE_BAN,
} from '@shared/constants';
import { AppRequest } from '@shared/types';

export type UserIdExtractor = (req: AppRequest) => string;

export const emailAsIdExtractor: UserIdExtractor = (httpReq: any): string =>
  httpReq?.body?.email;

export const usernameAsIdExtractor: UserIdExtractor = (httpReq: any): string =>
  httpReq?.body?.username;

export const walletAddressAsIdExtractor: UserIdExtractor = (
  httpReq: any,
): string => httpReq?.body?.walletAddress || httpReq?.body?.userAddress;

const userIpExtractor: UserIdExtractor = (httpReq: any): string => {
  return (
    httpReq.ip ||
    httpReq.headers['x-forwarded-for']?.split(',').shift() ||
    httpReq.connection?.remoteAddress ||
    'unknown_ip'
  );
};

const userIdExtractor: UserIdExtractor = (httpReq: any): string => {
  const user = httpReq.activeUser ||
    httpReq.user ||
    httpReq.activeSystemUser ||
    httpReq.systemUser || { id: '' };

  return user?.id;
};

export const MaxConcurrencyCall = (maxConcurrency: number) =>
  SetMetadata(METADATA_KEY.MAX_CONCURRENCY_CALL, maxConcurrency);

const defaultUserIdExtractors = [userIdExtractor, userIpExtractor];

export const UseUserIdExtractor = (extractors: UserIdExtractor[]) =>
  SetMetadata(METADATA_KEY.USER_ID_EXTRACTOR, extractors);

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
      'lego-gsw-backend',
    );

    const httpReq: any = ctx.switchToHttp().getRequest();
    const logId = httpReq.headers[HEADER_KEY.LOG_ID];
    const customUserIdExtractors: UserIdExtractor[] =
      this.reflector.get(METADATA_KEY.USER_ID_EXTRACTOR, ctx.getHandler()) ||
      [];

    const userIdExtractors = [
      ...customUserIdExtractors,
      ...defaultUserIdExtractors,
    ];

    const userId = userIdExtractors
      .map((extractor) => extractor(httpReq))
      .filter(Boolean)[0];

    if (!userId) {
      return throwError(() => new Error('empty user id extracted'));
    }

    const method = httpReq.method;

    const reqUrl = httpReq.path;

    const routeIdentifier = `${appName}:${userId}:${method}:${reqUrl}`;
    const userSpamCountCacheKey = `${appName}:user-spam-api-ban:${userId}`;
    const userSpamCount = await this.cacheEngine.getNumber(
      userSpamCountCacheKey,
    );
    if (userSpamCount >= USER_SPAM_LIMIT_BEFORE_BAN) {
      this.logger.warn(
        `user ${userId} is banned for excessive API calls. Path: ${routeIdentifier}`,
      );

      return throwError(() => new ForbiddenException('User is banned!'));
    }

    const cacheKey = createHash('sha1').update(routeIdentifier).digest('hex');

    const maxConcurrencyCall =
      this.reflector.get(METADATA_KEY.MAX_CONCURRENCY_CALL, ctx.getHandler()) ||
      DEFAULT_MAX_CONCURRENT_CALL;

    // Incrby and ensure TTL is Set. If it's already set, but below threshold, renew it
    const [newValue] = await this.cacheEngine.multiEval([
      [
        scripts.luaScripts.IncrByAndEnsureTTLIsSet,
        1,
        cacheKey,
        1,
        CALL_QUEUE_EXPIRATION_SECS,
      ],
      [
        scripts.luaScripts.RefreshTTLIfBelowThreshold,
        1,
        cacheKey,
        CALL_QUEUE_SAFE_THRESHOLD,
        CALL_QUEUE_EXPIRATION_SECS,
      ],
    ]);

    if (newValue > maxConcurrencyCall) {
      this.logger.warn(
        `user ${userId} exceeded concurrency limit for path ${routeIdentifier}`,
      );

      await this.cacheEngine.decrBy(cacheKey, 1);
      const newBanValue = (await this.cacheEngine.eval(
        scripts.luaScripts.IncrByAndEnsureTTLIsSet,
        1,
        userSpamCountCacheKey,
        1,
        SPAM_BAN_EXPIRAION_SECS,
      )) as number;

      if (newBanValue >= USER_SPAM_LIMIT_BEFORE_BAN) {
        this.logger.warn(
          `user ${userId} is banned for 5 minutes due to excessive API calls`,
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
            `Timeout error for user ${userId}. Path: ${cacheKey}`,
          );
          this.auditService.emitLog(
            new ErrorLog({
              logId,
              userId: userId,
              message: `Timeout error for user ${userId}`,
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

export function UseCallQueue(maxConcurrency?: number) {
  return applyDecorators(
    SetMetadata(METADATA_KEY.MAX_CONCURRENCY_CALL, maxConcurrency),
    UseInterceptors(CallQueueInterceptor),
  );
}
