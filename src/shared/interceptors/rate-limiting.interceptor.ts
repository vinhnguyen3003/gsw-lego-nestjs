import {
  CacheScriptEvaluator,
  CacheService,
  scripts,
} from 'mvc-common-toolkit';
import { Observable, throwError } from 'rxjs';

import {
  BadRequestException,
  CallHandler,
  ExecutionContext,
  Inject,
  Injectable,
  NestInterceptor,
  SetMetadata,
  UseInterceptors,
  applyDecorators,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';

import {
  INJECTION_TOKEN,
  METADATA_KEY,
  RATE_LIMIT_SAFE_THRESHOLD,
} from '@shared/constants';

@Injectable()
export class RateLimitingInterceptor implements NestInterceptor {
  constructor(
    protected configService: ConfigService,
    protected reflector: Reflector,

    @Inject(INJECTION_TOKEN.REDIS_SERVICE)
    protected cacheService: CacheService & CacheScriptEvaluator,
  ) {}

  public async intercept(
    context: ExecutionContext,
    next: CallHandler<any>,
  ): Promise<Observable<any>> {
    const rateLimit =
      this.reflector.get(METADATA_KEY.RATE_LIMITING, context.getHandler()) ||
      60;

    const request: any = context.switchToHttp().getRequest();
    const user = request.activeUser || request.user;

    const requestIp =
      user?.id || (request.ips.length ? request.ips[0] : request.ip);
    const endpoint = request.path;
    const method = request.method;

    const cacheKey = `route_rate_limiting:${endpoint}:${method}:${requestIp}`;
    const [userReqCount] = await this.cacheService.multiEval([
      [
        scripts.luaScripts.IncrByAndEnsureTTLIsSet,
        1,
        cacheKey,
        1,
        60, // Rate limit is applied for req per minute
      ],
      [
        scripts.luaScripts.RefreshTTLIfBelowThreshold,
        1,
        cacheKey,
        RATE_LIMIT_SAFE_THRESHOLD,
        60, // Rate limit is applied for req per minute
      ],
    ]);

    if (userReqCount > rateLimit) {
      return throwError(() => {
        return new BadRequestException('too many request');
      });
    }

    return next.handle();
  }
}

export const ReqPerMinute = (reqPerMinute: number) =>
  SetMetadata(METADATA_KEY.RATE_LIMITING, reqPerMinute);

export const ApplyRateLimiting = (req_per_minute = 60) => {
  return applyDecorators(
    UseInterceptors(RateLimitingInterceptor),
    ReqPerMinute(req_per_minute),
  );
};
