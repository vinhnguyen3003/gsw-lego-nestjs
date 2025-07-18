import { OAuth2Client } from 'google-auth-library';
import {
  AuditService,
  ErrorLog,
  HttpResponse,
  stringUtils,
} from 'mvc-common-toolkit';

import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { APP_ACTION, ERR_CODE, INJECTION_TOKEN } from '@shared/constants';
import { GoogleUserPayload } from '@shared/types';
import { generateInternalServerResult } from '@shared/utils/operation-result';

@Injectable()
export class GoogleService {
  protected logger = new Logger(GoogleService.name);

  private client: OAuth2Client;
  private googleClientId: string;

  constructor(
    @Inject(INJECTION_TOKEN.AUDIT_SERVICE)
    protected auditService: AuditService,

    protected configService: ConfigService,
  ) {
    this.googleClientId = this.configService.getOrThrow('GOOGLE_CLIENT_ID');
    this.client = new OAuth2Client();
  }

  public async verify(token: string): Promise<HttpResponse<GoogleUserPayload>> {
    try {
      const ticket = await this.client.verifyIdToken({
        idToken: token,
        audience: this.googleClientId,
      });
      const data = ticket.getPayload() as GoogleUserPayload;

      return { success: true, data };
    } catch (error) {
      this.logger.error(error.message, error.stack);

      this.auditService.emitLog(
        new ErrorLog({
          logId: stringUtils.generateRandomId(),
          message: error.message,
          action: APP_ACTION.GOOGLE_LOGIN,
        }),
      );

      return generateInternalServerResult(
        error.message,
        ERR_CODE.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
