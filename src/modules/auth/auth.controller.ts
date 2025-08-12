import { HttpResponse, bcryptHelper, stringUtils } from 'mvc-common-toolkit';

import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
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
  SOCIAL_TYPE,
  URL_PREFIX,
} from '@shared/constants';
import { LogId } from '@shared/decorators/logging';
import { RequestUser } from '@shared/decorators/request-user';
import { AuthGuard } from '@shared/guards/auth.guard';
import { UseCallQueue } from '@shared/interceptors/call-queue.interceptor';
import { ApplyRateLimiting } from '@shared/interceptors/rate-limiting.interceptor';
import { GoogleService } from '@shared/services/google.service';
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
  GoogleLoginDTO,
  LoginDTO,
  RegisterDTO,
  ResendEmailDTO,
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
    protected googleService: GoogleService,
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
    const foundUser: UserDocument = await this.userService.getById(user.id);

    if (!foundUser) {
      return generateNotFoundResult('user not found');
    }

    const isOldPasswordValid = await bcryptHelper.compare(
      dto.oldPassword,
      foundUser.password,
    );

    if (!isOldPasswordValid) {
      return generateBadRequestResult(
        'old password not correct',
        ERR_CODE.OLD_PASSWORD_INCORRECT,
      );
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

    return {
      success: true,
      data: {
        access_token: await this.jwtService.signAsync({ id: user.id }),
        user: extractPublicUserInfo(user),
      },
    };
  }

  @Post('google/login')
  @ApiOperation({ summary: 'login with google' })
  public async loginGoogle(@Body() body: GoogleLoginDTO) {
    const verifyResult = await this.googleService.verify(body.credential);

    if (!verifyResult?.success)
      return generateBadRequestResult(
        'google invalid credential',
        ERR_CODE.GOOGLE_INVALID_CREDENTIAL,
      );

    const { sub, family_name, email, given_name } = verifyResult.data;

    let user = await this.userService.getOne({
      metadata: {
        socialType: SOCIAL_TYPE.GOOGLE,
        socialId: sub,
      },
    });

    if (!user) {
      const foundUserByEmail = await this.userService.getOne({ email: email });

      if (foundUserByEmail) {
        return generateConflictResult(
          'email already existed',
          ERR_CODE.EMAIL_ALREADY_EXISTED,
        );
      }

      const rd = Math.floor(Math.random() * 1e6)
        .toString()
        .padStart(6, '0');

      const username =
        email
          .split('@')[0]
          .toLowerCase()
          .replace(/[^a-zA-Z0-9 ]/g, '_') + `_gg_${rd}`;

      user = await this.userService.create({
        metadata: {
          socialType: SOCIAL_TYPE.GOOGLE,
          socialId: sub,
        },
        username,
        email,
        token: 'null',
        isVerified: true,
        firstName: given_name,
        lastName: family_name,
      });
    }

    return {
      success: true,
      data: {
        access_token: await this.jwtService.signAsync({ id: user.id }),
        user,
      },
    };
  }
}
