import {
  AuditService,
  ErrorLog,
  OperationResult,
  bcryptHelper,
} from 'mvc-common-toolkit';

import { Inject, Injectable, Logger } from '@nestjs/common';

import { SystemUserDocument } from '@modules/system-user/system-user.model';
import { SystemUserService } from '@modules/system-user/system-user.service';

import {
  APP_ACTION,
  ENTITY_STATUS,
  ERR_CODE,
  INJECTION_TOKEN,
} from '@shared/constants';
import {
  generateForbiddenResult,
  generateInternalServerResult,
  generateNotFoundResult,
} from '@shared/utils/operation-result';
import { extractSystemUserInfo } from '@shared/utils/user';

import { AdminLoginDTO } from '../dtos/auth-admin.dto';

@Injectable()
export class AuthAdminService {
  protected logger = new Logger(AuthAdminService.name);
  constructor(
    protected systemUserService: SystemUserService,

    @Inject(INJECTION_TOKEN.AUDIT_SERVICE)
    protected auditService: AuditService,
  ) {}

  public async login(
    logId: string,
    data: AdminLoginDTO,
  ): Promise<OperationResult> {
    try {
      const systemUser: SystemUserDocument =
        await this.systemUserService.getOne({
          username: data.username,
        });

      if (!systemUser) {
        return generateNotFoundResult('system user not found');
      } else if (systemUser.status !== ENTITY_STATUS.ACTIVE) {
        return generateForbiddenResult('user not active');
      }

      const isPasswordValid = await bcryptHelper.compare(
        data.password,
        systemUser.password,
      );

      if (!isPasswordValid) {
        return generateForbiddenResult(
          'password or username incorrect',
          ERR_CODE.PASSWORD_OR_USERNAME_INCORRECT,
        );
      }

      return {
        success: true,
        data: extractSystemUserInfo(systemUser),
      };
    } catch (error) {
      this.logger.error(error.message, error.stack);

      this.auditService.emitLog(
        new ErrorLog({
          logId: logId,
          message: error.message,
          payload: data,
          action: APP_ACTION.ADMIN_LOGIN,
        }),
      );

      return generateInternalServerResult(error.message);
    }
  }
}
