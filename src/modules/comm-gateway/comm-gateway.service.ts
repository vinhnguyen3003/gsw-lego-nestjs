import {
  AuditService,
  ErrorLog,
  OperationResult,
  stringUtils,
} from 'mvc-common-toolkit';
import { firstValueFrom } from 'rxjs';

import { HttpService } from '@nestjs/axios';
import { HttpStatus, Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import {
  SendMailDTO,
  SendSmsDTO,
} from '@modules/comm-gateway/comm-gateway.dto';

import {
  APP_ACTION,
  ENV_KEY,
  ERR_CODE,
  INJECTION_TOKEN,
} from '@shared/constants';

@Injectable()
export class CommGatewayService {
  protected logger = new Logger(CommGatewayService.name);
  constructor(
    protected httpService: HttpService,
    protected configService: ConfigService,

    @Inject(INJECTION_TOKEN.AUDIT_SERVICE)
    protected auditService: AuditService,
  ) {}

  public getApiGateway(urlPrefix: string): string {
    const baseUrlGateway = this.configService.get(ENV_KEY.COMM_GATEWAY_URL);
    const url = `${baseUrlGateway}${urlPrefix}`;
    return url;
  }

  public get authToken(): string {
    return this.configService.getOrThrow(ENV_KEY.COMM_GATEWAY_SECRET);
  }

  public async sendSmsService(
    SendSmsDTO: SendSmsDTO,
  ): Promise<OperationResult> {
    const { to, content, accountOption, urlPrefix } = SendSmsDTO;

    try {
      const result = await firstValueFrom(
        this.httpService.post(
          this.getApiGateway(urlPrefix),
          { to, content, accountOption },
          {
            headers: {
              Authorization: `Bearer ${this.authToken}`,
            },
          },
        ),
      );

      if (!result.data.success) {
        this.auditService.emitLog(
          new ErrorLog({
            logId: stringUtils.generateRandomId(),
            message: result.data.message,
            action: APP_ACTION.COMM_GATEWAYS_SMS,
          }),
        );

        return {
          success: false,
          message: result.data.message,
        };
      }

      return {
        success: true,
      };
    } catch (error) {
      this.logger.error(error.message, error.stack);

      this.auditService.emitLog(
        new ErrorLog({
          logId: stringUtils.generateRandomId(),
          message: error.message,
          action: APP_ACTION.COMM_GATEWAYS_MAIL,
        }),
      );

      return {
        success: false,
        code: ERR_CODE.INTERNAL_SERVER_ERROR,
        httpCode: HttpStatus.BAD_REQUEST,
      };
    }
  }

  public async sendEmailService(
    data: SendMailDTO,
    urlPrefix: string,
  ): Promise<OperationResult> {
    const { emailAccount, to, cc, bcc, subject, content, emailTemplate } = data;

    this.logger.debug({ sendEmailURL: this.getApiGateway(urlPrefix) });

    try {
      const result = await firstValueFrom(
        this.httpService.post(
          this.getApiGateway(urlPrefix),
          { emailAccount, to, cc, bcc, subject, content, emailTemplate },
          {
            headers: {
              Authorization: `Bearer ${this.authToken}`,
            },
          },
        ),
      );

      if (!result.data.success) {
        this.auditService.emitLog(
          new ErrorLog({
            logId: stringUtils.generateRandomId(),
            message: result.data.code,
            action: APP_ACTION.COMM_GATEWAYS_MAIL,
          }),
        );

        return {
          success: false,
          code: result.data.code,
        };
      }

      return {
        success: true,
      };
    } catch (error) {
      this.logger.error(error.message, error.stack);

      this.auditService.emitLog(
        new ErrorLog({
          logId: stringUtils.generateRandomId(),
          message: error.message,
          action: APP_ACTION.COMM_GATEWAYS_MAIL,
        }),
      );

      return {
        success: false,
        code: ERR_CODE.INTERNAL_SERVER_ERROR,
        httpCode: HttpStatus.BAD_REQUEST,
      };
    }
  }
}
