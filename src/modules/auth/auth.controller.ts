import { HttpResponse } from 'mvc-common-toolkit';

import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { UserDocument } from '@modules/user/user.model';
import { UserService } from '@modules/user/user.service';

import { LogId } from '@shared/decorators/logging';
import { RequestUser } from '@shared/decorators/request-user';
import { AuthGuard } from '@shared/guards/auth.guard';
import { UseCallQueue } from '@shared/interceptors/call-queue.interceptor';
import { extractPublicUserInfo } from '@shared/utils/user';

import { LoginDTO, RegisterDTO } from './auth.dto';
import { AuthService } from './auth.service';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(
    protected authService: AuthService,
    protected jwtService: JwtService,
    protected userService: UserService,
    protected configService: ConfigService,
  ) {}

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
    @RequestUser() user: UserDocument,
  ): Promise<HttpResponse> {
    return {
      success: true,
      data: extractPublicUserInfo(user),
    };
  }
}
