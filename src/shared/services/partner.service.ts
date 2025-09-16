import {
  AuditService,
  ErrorLog,
  HttpMethod,
  HttpRequestOption,
  HttpResponse,
  HttpService,
  OperationResult,
  stringUtils,
} from 'mvc-common-toolkit';

import { HttpStatus, Injectable } from '@nestjs/common';

import { APP_ACTION, ERR_CODE } from '@shared/constants';

const httpMethodsWithBody = ['put', 'post', 'patch'];

interface SendToPartnerOptions {
  emitAudit: boolean | ((response: HttpResponse | OperationResult) => boolean);
  appAction: string;
}

@Injectable()
export abstract class PartnerService {
  constructor(
    protected httpService: HttpService,
    protected auditService: AuditService,
  ) {}

  protected abstract get partnerServerUrl(): string;
  protected abstract partnerRequestOption(): HttpRequestOption;

  public async sendToPartner(
    method: HttpMethod,
    path: string,
    payload?: Record<string, any>,
    options: Partial<SendToPartnerOptions> = {
      emitAudit: true,
      appAction: APP_ACTION.SEND_HTTP_REQUEST,
    },
  ): Promise<HttpResponse> {
    const url = this.partnerServerUrl + path;
    const requestOptions = this.partnerRequestOption();

    if (httpMethodsWithBody.some((m) => m === method)) {
      requestOptions.body = payload;
    } else if (method === 'get') {
      requestOptions.query = payload;
    }

    const response = await this.httpService.send(method, url, requestOptions);

    if (
      !response.success &&
      (response.httpCode === HttpStatus.UNAUTHORIZED ||
        response.message.includes('401'))
    ) {
      return {
        success: false,
        message: response.message,
        code: ERR_CODE.UNAUTHORIZED,
        httpCode: HttpStatus.UNAUTHORIZED,
      };
    }

    if (!response.success) {
      if (
        (typeof options.emitAudit === 'boolean' && options.emitAudit) ||
        (typeof options.emitAudit === 'function' &&
          options.emitAudit?.(response))
      ) {
        this.auditService.emitLog(
          new ErrorLog({
            logId: stringUtils.generateRandomId(),
            message: response.message,
            action: options?.appAction,
            payload,
            metadata: {
              response,
              url,
              method,
              requestOptions: JSON.stringify(
                requestOptions.body || requestOptions.query,
                stringUtils.maskFn,
              ),
            },
          }),
        );
      }

      return {
        success: false,
        message: response.message,
        code: response.code,
        httpCode: response.httpCode,
      };
    }

    return {
      success: true,
      data: response.data,
    };
  }
}
