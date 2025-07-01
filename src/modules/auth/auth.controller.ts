import { HttpResponse, stringUtils } from 'mvc-common-toolkit';

import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { UserDocument } from '@modules/user/user.model';
import { UserService } from '@modules/user/user.service';

import { ENV_KEY } from '@shared/constants';
import { RequestUser } from '@shared/decorators/request-user';
import { AuthGuard } from '@shared/guards/auth.guard';
import { extractPublicUserInfo } from '@shared/utils/user';

import { LoginDTO, RegisterDTO } from './auth.dto';
import { AuthService } from './auth.service';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  protected verifyUrl = `${this.configService.get(ENV_KEY.APP_PUBLIC_URL)}/wait-verify?token=`;
  constructor(
    protected authService: AuthService,
    protected jwtService: JwtService,
    protected userService: UserService,
    protected configService: ConfigService,
  ) {}

  @Post('register')
  @ApiOperation({ summary: 'register user' })
  public async register(@Body() dto: RegisterDTO): Promise<HttpResponse> {
    const validationResult = dto.validate();

    if (!validationResult.success) {
      return validationResult;
    }

    const duplicationCheck = await this.userService.verifyUserUniqueness(dto);

    if (!duplicationCheck.success) {
      return duplicationCheck;
    }

    const registerResult = await this.authService.register(
      stringUtils.generateRandomId(),
      dto,
    );

    if (!registerResult.success) {
      return registerResult;
    }

    const { data } = registerResult;

    const token = this.authService.generateOtpToken();

    await this.userService.updateById(registerResult.data.id, { token });

    return {
      success: true,
      data: extractPublicUserInfo(data),
    };
  }

  @Post('login')
  @ApiOperation({ summary: 'login user' })
  public async login(@Body() dto: LoginDTO): Promise<HttpResponse> {
    const loginResult = await this.authService.login(
      stringUtils.generateRandomId(),
      dto,
    );

    if (!loginResult.success) {
      return loginResult;
    }

    const { data } = loginResult;

    return {
      success: true,
      data: {
        access_token: await this.jwtService.signAsync({
          id: data.id,
        }),
        user: extractPublicUserInfo(data),
      },
    };
  }

  @ApiBearerAuth()
  @Get('whoami')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'get user info' })
  public async whoami(
    @RequestUser() user: UserDocument,
  ): Promise<HttpResponse> {
    return {
      success: true,
      data: extractPublicUserInfo(user),
    };
  }
}
