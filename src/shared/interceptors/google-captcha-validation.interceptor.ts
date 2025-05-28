import { AuditService, AxiosHttpService, FatalLog } from 'mvc-common-toolkit';
import { Observable, of } from 'rxjs';

import {
  CallHandler,
  ExecutionContext,
  HttpStatus,
  Inject,
  Injectable,
  Logger,
  NestInterceptor,
  UseInterceptors,
  applyDecorators,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiHeader } from '@nestjs/swagger';

import {
  ENV_KEY,
  ERR_CODE,
  HEADER_KEY,
  INJECTION_TOKEN,
} from '@shared/constants';

@Injectable()
export class GoogleReCaptchaValidationInterceptor implements NestInterceptor {
  private logger = new Logger(GoogleReCaptchaValidationInterceptor.name, {
    timestamp: true,
  });

  constructor(
    @Inject(INJECTION_TOKEN.HTTP_SERVICE)
    protected httpService: AxiosHttpService,
    protected configService: ConfigService,

    @Inject(INJECTION_TOKEN.AUDIT_SERVICE)
    protected auditService: AuditService,
  ) {}

  public async intercept(
    context: ExecutionContext,
    next: CallHandler<any>,
  ): Promise<Observable<any>> {
    const request: any = context.switchToHttp().getRequest();
    const logId = request.headers[HEADER_KEY.LOG_ID] as string;

    const isRecaptchaEnabled = this.configService.get<string>(
      ENV_KEY.GOOGLE_RECAPTCHA_ENABLED,
      'true',
    );

    if (isRecaptchaEnabled === 'false') {
      this.logger.debug(`[${logId}]: ReCaptcha disabled.`);

      return next.handle();
    }

    const token = request.header(HEADER_KEY.CAPTCHA_TOKEN) as unknown;
    if (!token || !(await this.isTokenValid(logId, token as string))) {
      this.logger.debug(`[${logId}]: Invalid captcha token`);

      return of({
        success: false,
        code: ERR_CODE.INVALID_CAPTCHA_TOKEN,
        httpCode: HttpStatus.BAD_REQUEST,
      });
    }

    return next.handle();
  }

  private async isTokenValid(logId: string, token: string) {
    const secret = this.configService.getOrThrow(
      ENV_KEY.GOOGLE_RECAPTCHA_SECRET,
    );
    const endpoint = this.configService.get(
      ENV_KEY.GOOGLE_RECAPTCHA_VERIFY_ENDPOINT,
      'https://www.google.com/recaptcha/api/siteverify',
    );
    const query = new URLSearchParams({ secret, response: token }).toString();

    const response = await this.httpService.send(
      'post',
      `${endpoint}?${query}`,
    );

    return response?.data?.success === true;
  }
}

export function UseCaptcha() {
  return applyDecorators(
    UseInterceptors(GoogleReCaptchaValidationInterceptor),
    ApiHeader({
      name: HEADER_KEY.CAPTCHA_TOKEN,
      required: true,
    }),
  );
}
