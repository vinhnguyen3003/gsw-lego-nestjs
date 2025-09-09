import {
  CacheService,
  CloudStorageClient,
  HttpResponse,
  SET_CACHE_POLICY,
} from 'mvc-common-toolkit';
import * as UUID from 'uuid';

import {
  BadRequestException,
  Controller,
  Get,
  Inject,
  Request,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiHeader, ApiTags } from '@nestjs/swagger';

import { OSS_GATEWAY } from '@modules/oss/oss.module';

import { HEADER_KEY, INJECTION_TOKEN } from '@shared/constants';

import { AdminAuthGuard } from '../../../shared/guards/admin-auth.guard';

@ApiTags('admin uploads')
@ApiBearerAuth()
@UseGuards(AdminAuthGuard)
@Controller('admin/uploads')
export class AdminUploadController {
  constructor(
    @Inject(OSS_GATEWAY)
    protected ossGateway: CloudStorageClient,

    @Inject(INJECTION_TOKEN.REDIS_SERVICE)
    protected cacheService: CacheService,
  ) {}

  @Get('/session-token')
  public async generateSessionToken(): Promise<HttpResponse> {
    const sessionToken = UUID.v4();

    await this.cacheService.set(
      `upload:session_token:${sessionToken}`,
      sessionToken,
      { policy: SET_CACHE_POLICY.WITH_TTL, value: 15000 },
    );

    return { data: sessionToken, success: true };
  }

  @Get('/temp-upload-credentials')
  @ApiHeader({ name: HEADER_KEY.SESSION_TOKEN })
  public async generateTempCredentialsForUpload(
    @Request() req,
  ): Promise<HttpResponse> {
    const sessionToken = req.header('x-session-token');

    if (!sessionToken) {
      throw new BadRequestException('missing session token header');
    }

    const foundSessionToken = await this.cacheService.get(
      `upload:session_token:${sessionToken}`,
    );

    if (!foundSessionToken) {
      throw new UnauthorizedException('session token not found');
    }

    const tempCredentials = await this.getTempCredentials(sessionToken);

    return { data: tempCredentials, success: true };
  }

  protected async getTempCredentials(sessionToken: string) {
    const temporaryCredentials =
      await this.ossGateway.generateTmpCredentials(sessionToken);

    return temporaryCredentials;
  }
}
