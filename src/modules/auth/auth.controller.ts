import { HttpResponse, bcryptHelper, stringUtils } from 'mvc-common-toolkit';

import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { SendMailDTO } from '@modules/comm-gateway/comm-gateway.dto';
import { CommGatewayService } from '@modules/comm-gateway/comm-gateway.service';
import { UserDocument } from '@modules/user/user.model';
import { UserService } from '@modules/user/user.service';

import {
  EMAIL_TEMPLATE,
  ENTITY_STATUS,
  ENV_KEY,
  ERR_CODE,
  GATEWAYS_ACCOUNT,
  MAX_SEND_EMAIL_RECORDS_PER_MINUTE,
  URL_PREFIX,
} from '@shared/constants';
import { LogId } from '@shared/decorators/logging';
import { RequestUser } from '@shared/decorators/request-user';
import { AuthGuard } from '@shared/guards/auth.guard';
import { UseCallQueue } from '@shared/interceptors/call-queue.interceptor';
import { ApplyRateLimiting } from '@shared/interceptors/rate-limiting.interceptor';
import { UserAuthProfile } from '@shared/types';
import {
  generateBadRequestResult,
  generateConflictResult,
  generateNotFoundResult,
} from '@shared/utils/operation-result';
import { extractPublicUserInfo } from '@shared/utils/user';

import {
  ChangePasswordDTO,
  ForgotPasswordDTO,
  LoginDTO,
  RegisterDTO,
  ResendEmailDTO,
  SocialAccountDTO,
  VerifyAccountDTO,
} from './auth.dto';
import { AuthService } from './auth.service';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(
    protected authService: AuthService,
    protected jwtService: JwtService,
    protected userService: UserService,
    protected configService: ConfigService,
    protected commGatewayService: CommGatewayService,
  ) {}

  protected get verifyUrl(): string {
    return `${this.configService.get(ENV_KEY.APP_PUBLIC_URL)}/wait-verify?token=`;
  }

  @UseCallQueue()
  @Post('register')
  @ApiOperation({ summary: 'register user' })
  public async register(
    @LogId() logId: string,
    @Body() dto: RegisterDTO,
  ): Promise<HttpResponse> {
    const validationResult = dto.validate();

    if (!validationResult.success) {
      return validationResult;
    }

    const duplicationCheck = await this.userService.verifyUserUniqueness(dto);

    if (!duplicationCheck.success) {
      return duplicationCheck;
    }

    const registerResult = await this.authService.register(logId, dto);

    if (!registerResult.success) {
      return registerResult;
    }

    const { data } = registerResult;

    const token = this.authService.generateOtpToken();

    await this.userService.updateById(registerResult.data.id, { token });

    const mailDto: SendMailDTO = {
      emailAccount: GATEWAYS_ACCOUNT.DEFAULT_ACCOUNT,
      to: dto.email,
      subject: 'Please verify your email',
      content: {
        account: dto.email,
        verifyUrl: this.verifyUrl + token,
      },
      emailTemplate: EMAIL_TEMPLATE.EXAMPLE_VERIFY,
    };

    this.commGatewayService.sendEmailService(mailDto, URL_PREFIX.EMAIL);

    return {
      success: true,
      data: extractPublicUserInfo(data),
    };
  }

  @UseCallQueue()
  @Post('login')
  @ApiOperation({ summary: 'login user' })
  public async login(
    @LogId() logId: string,
    @Body() dto: LoginDTO,
  ): Promise<HttpResponse> {
    const loginResult = await this.authService.login(logId, dto);

    if (!loginResult.success) {
      return loginResult;
    }

    const { data } = loginResult;

    const access_token = await this.jwtService.signAsync({
      id: data.id,
    });

    return {
      success: true,
      data: {
        access_token,
        user: extractPublicUserInfo(data),
      },
    };
  }

  @ApiBearerAuth()
  @Get('whoami')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'get user info' })
  public async whoami(
    @RequestUser() user: UserAuthProfile,
  ): Promise<HttpResponse> {
    return {
      success: true,
      data: user,
    };
  }

  @Post('forgot-password')
  @ApplyRateLimiting(MAX_SEND_EMAIL_RECORDS_PER_MINUTE)
  @ApiOperation({ summary: 'user forgot password' })
  public async forgotPassword(
    @LogId() logId: string,
    @Body() body: ForgotPasswordDTO,
  ): Promise<HttpResponse> {
    const resetResult = await this.authService.beginForgotUserPassword(
      logId,
      body.email,
    );

    if (!resetResult.success) {
      return resetResult;
    }

    return {
      success: true,
    };
  }

  @Post('change-password')
  @ApplyRateLimiting(2)
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'user change password' })
  public async changePassword(
    @RequestUser() user: UserAuthProfile,
    @Body() dto: ChangePasswordDTO,
  ): Promise<HttpResponse> {
    const validationResult = dto.validate(user.hasPassword);

    if (!validationResult.success) {
      return validationResult;
    }

    const foundUser: UserDocument = await this.userService.getById(user.id);

    if (!foundUser) {
      return generateNotFoundResult('user not found');
    }

    if (user.hasPassword) {
      if (!foundUser.password) {
        return generateBadRequestResult(
          'No existing password found for user',
          ERR_CODE.NO_PASSWORD_SET,
        );
      }

      const isOldPasswordValid = await bcryptHelper.compare(
        dto.oldPassword,
        foundUser.password,
      );

      if (!isOldPasswordValid) {
        return generateBadRequestResult(
          'Old password is incorrect',
          ERR_CODE.OLD_PASSWORD_INCORRECT,
        );
      }
    } else {
      if (foundUser.password) {
        return generateBadRequestResult(
          'User already has a password set',
          ERR_CODE.PASSWORD_ALREADY_SET,
        );
      }
    }

    const errMsg = stringUtils.validatePasswordStrengthWithMessage(
      dto.newPassword,
    );

    if (errMsg) {
      return generateBadRequestResult(errMsg, ERR_CODE.INVALID_PASSWORD_FORMAT);
    }

    const hashedPassword = await bcryptHelper.hash(dto.newPassword);

    await this.userService.updateById(user.id, {
      password: hashedPassword,
    });

    return {
      success: true,
    };
  }

  @Post('resend-email')
  @ApplyRateLimiting(MAX_SEND_EMAIL_RECORDS_PER_MINUTE)
  @ApiOperation({ summary: 'resend email' })
  public async resendEmail(@Body() dto: ResendEmailDTO): Promise<HttpResponse> {
    const user: UserDocument = await this.userService.getOne({
      email: dto.email,
    });

    if (!user) {
      return generateNotFoundResult('user not found');
    }

    if (user.status !== ENTITY_STATUS.ACTIVE) {
      return generateBadRequestResult(
        'you account is deactivated',
        ERR_CODE.ACCOUNT_DEACTIVATED,
      );
    }

    if (user.isVerified) {
      return generateConflictResult(
        'user already verified',
        ERR_CODE.USER_ALREADY_VERIFIED,
      );
    }

    const token = this.authService.generateOtpToken();
    const userId = (user as any)._id.toString();

    await this.userService.updateById(userId, { token });

    const mailDto: SendMailDTO = {
      emailAccount: GATEWAYS_ACCOUNT.DEFAULT_ACCOUNT,
      to: dto.email,
      subject: 'Please verify your email',
      content: {
        account: dto.email,
        verifyUrl: this.verifyUrl + token,
      },
      emailTemplate: EMAIL_TEMPLATE.EXAMPLE_VERIFY,
    };

    const result = await this.commGatewayService.sendEmailService(
      mailDto,
      URL_PREFIX.EMAIL,
    );

    return result;
  }

  @Post('verify-email')
  @ApplyRateLimiting(1)
  @ApiOperation({ summary: 'verify email' })
  public async verifyAccount(
    @Body() dto: VerifyAccountDTO,
  ): Promise<HttpResponse> {
    const user = await this.userService.getOne({ token: dto.token });

    if (!user) {
      return generateNotFoundResult(
        'invalid token or expired',
        ERR_CODE.INVALID_TOKEN,
      );
    }

    if (user.isVerified) {
      return generateConflictResult(
        'user already verified',
        ERR_CODE.USER_ALREADY_VERIFIED,
      );
    }

    await this.userService.updateById(user.id, {
      isVerified: true,
      token: null,
    });

    const access_token = await this.jwtService.signAsync({ id: user.id });

    return {
      success: true,
      data: {
        access_token,
        user: extractPublicUserInfo(user),
      },
    };
  }

  @Get('login/social')
  @ApiOperation({ summary: 'Get provider URL for social login' })
  public async getSocialLoginProviderUrl(
    @Query() dto: SocialAccountDTO,
  ): Promise<HttpResponse> {
    const response = await this.authService.getSocialLoginProviderUrl(
      dto.provider,
    );

    if (!response.success) {
      return response;
    }

    return {
      success: true,
      data: response.data,
    };
  }

  @Get('login/social/callback')
  @ApiOperation({ summary: 'Handle provider callback for social login' })
  public async handleSocialCallback(
    @Query() dto: SocialAccountDTO,
  ): Promise<HttpResponse> {
    const callbackResponse = await this.authService.socialLoginCallback(
      dto.provider,
      dto.code,
    );

    if (!callbackResponse.success) {
      return callbackResponse;
    }

    const response = await this.authService.loginOrCreateSocialAccount(
      callbackResponse.data,
    );

    if (!response.success) {
      return response;
    }

    return {
      success: true,
      data: response.data,
    };
  }
}
