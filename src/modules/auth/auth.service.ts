import {
  AuditService,
  CacheService,
  ErrorLog,
  HttpService,
  OperationResult,
  bcryptHelper,
  stringUtils,
} from 'mvc-common-toolkit';

import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

import { SendMailDTO } from '@modules/comm-gateway/comm-gateway.dto';
import { CommGatewayService } from '@modules/comm-gateway/comm-gateway.service';
import { UserSocialAccountDocument } from '@modules/user-social-account/user-social-account.model';
import { UserSocialAccountService } from '@modules/user-social-account/user-social-account.service';
import { UserDocument } from '@modules/user/user.model';
import { UserService } from '@modules/user/user.service';

import {
  APP_ACTION,
  EMAIL_TEMPLATE,
  ENTITY_STATUS,
  ERR_CODE,
  GATEWAYS_ACCOUNT,
  INJECTION_TOKEN,
  SOCIAL_CONFIG,
  URL_PREFIX,
} from '@shared/constants';
import { UserAuthSocialProfile } from '@shared/types';
import { isEmail } from '@shared/utils/email';
import {
  generateBadRequestResult,
  generateForbiddenResult,
  generateInternalServerResult,
  generateNotFoundResult,
} from '@shared/utils/operation-result';
import { extractPublicUserInfo } from '@shared/utils/user';
import { generatePassword } from '@shared/utils/validation';

import { LoginDTO, RegisterDTO } from './auth.dto';

@Injectable()
export class AuthService {
  protected logger = new Logger(AuthService.name);
  constructor(
    protected userService: UserService,
    protected jwtService: JwtService,
    protected commGateway: CommGatewayService,
    protected userSocialAccountService: UserSocialAccountService,
    protected configService: ConfigService,

    @Inject(INJECTION_TOKEN.AUDIT_SERVICE)
    protected auditService: AuditService,

    @Inject(INJECTION_TOKEN.REDIS_SERVICE)
    protected cacheService: CacheService,

    @Inject(INJECTION_TOKEN.HTTP_SERVICE)
    protected httpService: HttpService,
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
        return generateForbiddenResult(
          'password or username incorrect',
          ERR_CODE.PASSWORD_OR_USERNAME_INCORRECT,
        );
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

  public async beginForgotUserPassword(
    logId: string,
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
        subject: 'Forgot Password',
        content: {
          newPassword,
          username: user.email,
        },
        emailTemplate: EMAIL_TEMPLATE.PODBRICK_FORGOT,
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
          logId,
          message: error.message,
          action: APP_ACTION.USER_FORGOT_PASSWORD,
        }),
      );

      return generateBadRequestResult(error.message);
    }
  }

  public async getSocialLoginProviderUrl(
    provider: string,
  ): Promise<OperationResult> {
    const config = SOCIAL_CONFIG[provider];
    const queryParams = new URLSearchParams({
      client_id: this.configService.get(config.clientId),
      redirect_uri: this.configService.get(config.redirectUri),
      response_type: config.responseType,
      scope: config.scope.join(' '),
      ...config.extraParams,
    });

    return {
      success: true,
      data: { url: `${config.authUrl}?${queryParams.toString()}` },
    };
  }

  public async loginOrCreateSocialAccount(
    user: UserAuthSocialProfile,
  ): Promise<OperationResult> {
    const foundUserSocialAccount = await this.userSocialAccountService.getOne({
      provider: user.provider,
      providerUserId: user.providerUserId,
    });

    if (foundUserSocialAccount) {
      return this.handleLoginBySocialAccount(foundUserSocialAccount);
    }

    const foundUser = await this.userService.getOne({ email: user.email });

    if (foundUser) {
      return this.handleNormalAcountLogin(foundUser, user);
    }

    const newUser = await this.userService.create({
      email: user.email,
      username: user.email,
      password: null,
      firstName: user.firstName,
      lastName: user.lastName,
      token: null,
      isVerified: true,
    });

    await this.userSocialAccountService.create({
      userId: newUser.id,
      provider: user.provider,
      providerUserId: user.providerUserId,
    });

    const access_token = await this.jwtService.signAsync({ id: newUser.id });

    return {
      success: true,
      data: {
        access_token,
        user: extractPublicUserInfo(newUser),
      },
    };
  }

  protected verifyUserStatus(user: UserDocument): OperationResult {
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

    return {
      success: true,
    };
  }

  protected async handleLoginBySocialAccount(
    socialAccount: UserSocialAccountDocument,
  ): Promise<OperationResult> {
    const foundUser = await this.userService.getById(socialAccount.userId);

    if (!foundUser) {
      return generateNotFoundResult('user not found', ERR_CODE.NOT_FOUND);
    }

    const userStatusVerifyResult = this.verifyUserStatus(foundUser);
    if (!userStatusVerifyResult.success) {
      return userStatusVerifyResult;
    }

    const access_token = await this.jwtService.signAsync({
      id: foundUser.id,
    });

    return {
      success: true,
      data: {
        access_token,
        user: extractPublicUserInfo(foundUser),
      },
    };
  }

  protected async handleNormalAcountLogin(
    foundUser: UserDocument,
    userSocialProfile: UserAuthSocialProfile,
  ): Promise<OperationResult> {
    if (foundUser.password) {
      const userStatusVerifyResult = this.verifyUserStatus(foundUser);
      if (!userStatusVerifyResult.success) {
        return userStatusVerifyResult;
      }

      const createdResult = await this.userSocialAccountService.create({
        userId: foundUser.id,
        provider: userSocialProfile.provider,
        providerUserId: userSocialProfile.providerUserId,
      });

      if (!createdResult) {
        return generateInternalServerResult();
      }

      const access_token = await this.jwtService.signAsync({
        id: foundUser.id,
      });

      return {
        success: true,
        data: {
          access_token,
          user: extractPublicUserInfo(foundUser),
        },
      };
    }

    return generateForbiddenResult(
      'password or username incorrect',
      ERR_CODE.PASSWORD_OR_USERNAME_INCORRECT,
    );
  }

  public async socialLoginCallback(
    provider: string,
    code: string,
  ): Promise<OperationResult> {
    try {
      const config = SOCIAL_CONFIG[provider];
      const tokenResponse = await this.httpService.send(
        'post',
        config.tokenUrl,
        {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          data: new URLSearchParams({
            code,
            client_id: this.configService.get(config.clientId),
            client_secret: this.configService.get(config.clientSecret),
            redirect_uri: this.configService.get(config.redirectUri),
            grant_type: 'authorization_code',
          }).toString(),
        },
      );

      const accessToken = tokenResponse.data.access_token;
      const refreshToken = tokenResponse.data.refresh_token;

      const profileResponse = await this.httpService.send(
        'get',
        config.userInfoUrl,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        },
      );
      const profile = profileResponse.data;

      const user: UserAuthSocialProfile = {
        provider,
        providerUserId: profile.sub,
        email: profile.email,
        firstName: profile.given_name || profile.first_name,
        lastName: profile.family_name || profile.last_name,
        accessToken,
        refreshToken,
      };

      return {
        success: true,
        data: user,
      };
    } catch (error) {
      this.logger.error(error.message, error.stack);

      this.auditService.emitLog(
        new ErrorLog({
          logId: stringUtils.generateRandomId(),
          message: error.message,
          payload: provider,
          action: APP_ACTION.SOCIAL_LOGIN,
        }),
      );

      return generateBadRequestResult(error.message);
    }
  }
}
