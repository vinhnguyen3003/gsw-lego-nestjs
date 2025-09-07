import { stringUtils } from 'mvc-common-toolkit';
import { Observable, tap } from 'rxjs';

import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';

import { getLogId } from '@shared/decorators/logging';
import { AppRequest } from '@shared/types';

@Injectable()
export class HttpLoggingInterceptor implements NestInterceptor {
  private logger = new Logger(this.constructor.name, { timestamp: true });

  public intercept(
    context: ExecutionContext,
    next: CallHandler<any>,
  ): Observable<any> | Promise<Observable<any>> {
    const request: AppRequest = context.switchToHttp().getRequest();
    const logId = getLogId(request);

    const user = (request as any).user;
    if (user) {
      this.logger.debug(`[${logId}]: User: /${user.username}`);
    }

    const userIP =
      request.ip ||
      (request.headers['x-forwarded-for'] as string)?.split(',').shift() ||
      'unknown_ip';

    const isWebhookRoute = request.url.includes('/webhooks');
    const safeBody = isWebhookRoute
      ? '[HIDDEN]'
      : request.body
        ? JSON.stringify(request.body, stringUtils.maskFn)
        : '';

    this.logger.debug(
      `[${logId} IP:${userIP}]: Request: ${request.method} ${request.url} ${safeBody}`,
    );

    return next.handle().pipe(
      tap((responseBody) => {
        this.logger.debug(
          `[${logId} IP:${userIP}]: Response: ${JSON.stringify(
            responseBody,
            stringUtils.maskFn,
          ).slice(0, 100)}`,
        );
      }),
    );
  }
}
