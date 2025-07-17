import {
  AuditService,
  CacheService,
  ErrorLog,
  OperationResult,
  bcryptHelper,
  stringUtils,
} from 'mvc-common-toolkit';

import { HttpStatus, Inject, Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

import { UserDocument } from '@modules/user/user.model';
import { UserService } from '@modules/user/user.service';

import {
  APP_ACTION,
  ENTITY_STATUS,
  ERR_CODE,
  INJECTION_TOKEN,
} from '@shared/constants';
import { isEmail } from '@shared/utils/email';
import {
  generateBadRequestResult,
  generateForbiddenResult,
  generateNotFoundResult,
} from '@shared/utils/operation-result';

import { LoginDTO, RegisterDTO } from './auth.dto';

@Injectable()
export class AuthService {
  protected logger = new Logger(AuthService.name);
  constructor(
    protected userService: UserService,
    protected jwtService: JwtService,

    @Inject(INJECTION_TOKEN.AUDIT_SERVICE)
    protected auditService: AuditService,

    @Inject(INJECTION_TOKEN.REDIS_SERVICE)
    protected cacheService: CacheService,
  ) {}

  public async register(
    logId: string,
    data: RegisterDTO,
  ): Promise<OperationResult<UserDocument>> {
    try {
      const passwordHashed = await bcryptHelper.hash(data.password);

      const newUser = await this.userService.create({
        email: data.email.toLowerCase(),
        username: data.username.toLowerCase(),
        password: passwordHashed,
      });

      return {
        success: true,
        data: newUser,
      };
    } catch (error) {
      this.logger.error(error.message, error.stack);

      this.auditService.emitLog(
        new ErrorLog({
          logId,
          message: error.message,
          payload: data,
          action: APP_ACTION.REGISTER,
        }),
      );

      return generateBadRequestResult(error.message);
    }
  }

  public async login(
    logId: string,
    data: LoginDTO,
  ): Promise<OperationResult<UserDocument>> {
    try {
      let user: UserDocument;

      if (isEmail(data.usernameOrEmail)) {
        user = await this.userService.getOne(
          {
            email: data.usernameOrEmail,
          },
          { forceReload: true },
        );
      } else {
        user = await this.userService.getOne(
          {
            username: data.usernameOrEmail,
          },
          { forceReload: true },
        );
      }

      if (!user) {
        return generateNotFoundResult('user not found', ERR_CODE.NOT_FOUND);
      }

      if (user.status === ENTITY_STATUS.SUSPENDED) {
        return generateForbiddenResult(
          'user suspended',
          ERR_CODE.ACCOUNT_SUSPENDED,
        );
      }

      if (!user.isVerified) {
        return generateForbiddenResult(
          'user not verified',
          ERR_CODE.USER_NOT_VERIFIED,
        );
      }

      const isPasswordValid = await bcryptHelper.compare(
        data.password,
        user.password,
      );

      if (!isPasswordValid) {
        return {
          success: false,
          message: 'password incorrect',
          httpCode: HttpStatus.UNAUTHORIZED,
          code: ERR_CODE.UNAUTHORIZED,
        };
      }

      return {
        success: true,
        data: user,
      };
    } catch (error) {
      this.logger.error(error.message, error.stack);

      this.auditService.emitLog(
        new ErrorLog({
          logId,
          message: error.message,
          payload: data,
          action: APP_ACTION.LOGIN,
        }),
      );

      return generateBadRequestResult(error.message);
    }
  }

  public generateOtpToken(): string {
    return stringUtils.generatePassword(32).replace(/[^a-zA-Z ]/g, '');
  }
}
