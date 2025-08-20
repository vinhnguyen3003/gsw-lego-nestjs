import { CacheService } from 'mvc-common-toolkit';

import { Controller, Inject, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { AdminAuthGuard } from '@modules/auth/admin-auth.guard';
import { AuthService } from '@modules/auth/auth.service';
import { UserService } from '@modules/user/user.service';

import { INJECTION_TOKEN } from '@shared/constants';

import { UserAdminService } from './user-admin.service';

@ApiTags('admin users')
@ApiBearerAuth()
@UseGuards(AdminAuthGuard)
@Controller('admin/users')
export class UserAdminController {
  constructor(
    protected userService: UserService,
    protected userAdminService: UserAdminService,
    protected authService: AuthService,

    @Inject(INJECTION_TOKEN.REDIS_SERVICE)
    protected cacheService: CacheService,
  ) {}
}
