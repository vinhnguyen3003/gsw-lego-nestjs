import { HttpResponse, stringUtils } from 'mvc-common-toolkit';

import {
  Body,
  Controller,
  Get,
  Post,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { SystemUserDocument } from '@modules/system-user/system-user.model';

import { RequestSystemUser } from '@shared/decorators/request-user';
import {
  CallQueueInterceptor,
  UseCallQueue,
  UseUserIdExtractor,
  usernameAsIdExtractor,
} from '@shared/interceptors/call-queue.interceptor';
import { ApplyRateLimiting } from '@shared/interceptors/rate-limiting.interceptor';

import { AdminAuthGuard } from '../../../shared/guards/admin-auth.guard';
import { AdminLoginDTO } from '../dtos/auth-admin.dto';
import { AuthAdminService } from '../services/auth-admin.service';

@ApiTags('Admin Auth')
@Controller('admin/auth')
export class AuthAdminController {
  constructor(
    protected authAdminService: AuthAdminService,
    protected jwtService: JwtService,
  ) {}

  @Post('login')
  @UseCallQueue()
  @UseUserIdExtractor([usernameAsIdExtractor])
  @ApplyRateLimiting(10)
  @ApiOperation({ summary: 'Login system user' })
  public async login(@Body() dto: AdminLoginDTO): Promise<HttpResponse> {
    const loginResult = await this.authAdminService.login(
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
  @ApiOperation({ summary: 'View admin info' })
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
