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

import { SendMailDTO } from '@modules/comm-gateway/comm-gateway.dto';
import { CommGatewayService } from '@modules/comm-gateway/comm-gateway.service';
import { User } from '@modules/user/user.model';
import { UserService } from '@modules/user/user.service';

import {
  APP_ACTION,
  EMAIL_TEMPLATE,
  ENTITY_STATUS,
  ERR_CODE,
  GATEWAYS_ACCOUNT,
  INJECTION_TOKEN,
  URL_PREFIX,
} from '@shared/constants';
import { isEmail } from '@shared/utils/email';
import {
  generateBadRequestResult,
  generateForbiddenResult,
  generateInternalServerResult,
  generateNotFoundResult,
} from '@shared/utils/operation-result';
import { generatePassword, isValidDate } from '@shared/utils/validation';

import { LoginDTO, RegisterDTO } from './auth.dto';

@Injectable()
export class AuthService {
  protected logger = new Logger(AuthService.name);
  constructor(
    protected userService: UserService,
    protected jwtService: JwtService,
    protected commGateway: CommGatewayService,

    @Inject(INJECTION_TOKEN.AUDIT_SERVICE)
    protected auditService: AuditService,

    @Inject(INJECTION_TOKEN.REDIS_SERVICE)
    protected cacheService: CacheService,
  ) {}

  public async register(
    logId: string,
    data: RegisterDTO,
  ): Promise<OperationResult> {
    try {
      const passwordHashed = await bcryptHelper.hash(data.password);

      if (!isValidDate(data.birthdate)) {
        return generateBadRequestResult(
          'birthdate is invalid',
          ERR_CODE.BIRTHDATE_INVALID,
        );
      }

      const newUser = await this.userService.create({
        firstName: data.firstName,
        lastName: data.lastName,
        birthdate: data.birthdate,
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
          logId: logId,
          message: error.message,
          payload: data,
          action: APP_ACTION.REGISTER,
        }),
      );

      return generateBadRequestResult(error.message);
    }
  }

  public async login(logId: string, data: LoginDTO): Promise<OperationResult> {
    try {
      let user: User;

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
          logId: logId,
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

  public async beginForgotUserPassword(
    email: string,
  ): Promise<OperationResult> {
    email = email.toLowerCase();

    try {
      const user = await this.userService.getOne({ email: email });

      if (!user) {
        return generateNotFoundResult('user not found', ERR_CODE.NOT_FOUND);
      }

      if (user.status !== ENTITY_STATUS.ACTIVE) {
        return {
          success: false,
          message: 'account is deactivated',
          code: ERR_CODE.ACCOUNT_DEACTIVATED,
        };
      }

      const newPassword = generatePassword(18);
      const hashedPassword = await bcryptHelper.hash(newPassword);

      const SendMailDTO: SendMailDTO = {
        emailAccount: GATEWAYS_ACCOUNT.DEFAULT_ACCOUNT,
        to: user.email,
        subject: '[LEGOGSW] Forgot Password',
        content: {
          message: newPassword,
          account: user.email,
        },
        emailTemplate: EMAIL_TEMPLATE.EXAMPLE_FORGOT,
      };

      const checkSendEmail = await this.commGateway.sendEmailService(
        SendMailDTO,
        URL_PREFIX.EMAIL,
      );

      if (!checkSendEmail.success) {
        this.logger.error(`Failed to send email to ${email}`);

        return generateBadRequestResult(
          `failed to send email to ${email}`,
          ERR_CODE.INTERNAL_SERVER_ERROR,
        );
      }

      await this.userService.updateById(user.id, {
        password: hashedPassword,
        passwordResetAt: new Date(),
      });

      return {
        success: true,
      };
    } catch (error) {
      this.logger.error(error.message, error.stack);

      this.auditService.emitLog(
        new ErrorLog({
          logId: stringUtils.generateRandomId(),
          message: error.message,
          action: APP_ACTION.USER_FORGOT_PASSWORD,
        }),
      );
      return generateBadRequestResult(error.message);
    }
  }
}
