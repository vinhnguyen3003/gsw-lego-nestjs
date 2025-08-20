import {
  CacheService,
  HttpResponse,
  MailService,
  stringUtils,
} from 'mvc-common-toolkit';

import {
  Body,
  Controller,
  Get,
  Inject,
  Post,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { SystemUserDocument } from '@modules/system-user/system-user.model';
import { SystemUserService } from '@modules/system-user/system-user.service';

import { INJECTION_TOKEN } from '@shared/constants';
import { RequestSystemUser } from '@shared/decorators/request-user';
import { CallQueueInterceptor } from '@shared/interceptors/call-queue.interceptor';

import { AdminAuthGuard } from '../auth/admin-auth.guard';
import { AdminLoginDTO } from '../auth/auth.dto';
import { AuthService } from '../auth/auth.service';

@ApiTags('admin auth')
@Controller('admin/auth')
export class AuthAdminController {
  constructor(
    protected authService: AuthService,
    protected jwtService: JwtService,
    protected systemUserService: SystemUserService,
    protected configService: ConfigService,

    @Inject(INJECTION_TOKEN.REDIS_SERVICE)
    protected cacheService: CacheService,
  ) {}

  @Post('login')
  @UseInterceptors(CallQueueInterceptor)
  @ApiOperation({ summary: 'login system user' })
  public async login(@Body() dto: AdminLoginDTO): Promise<HttpResponse> {
    const loginResult = await this.authService.adminLogin(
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
        access_token: await this.jwtService.signAsync({ id: data.id }),
        systemUser: {
          id: data.id,
          username: data.username,
          fullName: data.fullName,
          status: data.status,
        },
      },
    };
  }

  @ApiBearerAuth()
  @UseGuards(AdminAuthGuard)
  @ApiOperation({ summary: 'admin info' })
  @Get('whoami')
  public async whoami(
    @RequestSystemUser() user: SystemUserDocument,
  ): Promise<HttpResponse> {
    return {
      success: true,
      data: {
        id: user.id,
        username: user.username,
        fullName: user.fullName,
        status: user.status,
      },
    };
  }
}
