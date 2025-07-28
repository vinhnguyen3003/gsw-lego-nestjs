import { HttpResponse } from 'mvc-common-toolkit';

import { Body, Controller, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { RequestUser } from '@shared/decorators/request-user';
import { AuthGuard } from '@shared/guards/auth.guard';
import { UseCallQueue } from '@shared/interceptors/call-queue.interceptor';
import { ApplyRateLimiting } from '@shared/interceptors/rate-limiting.interceptor';
import { extractPublicUserInfo } from '@shared/utils/user';

import { UpdateUserDTO } from './user.dto';
import { UserDocument } from './user.model';
import { UserService } from './user.service';

@ApiTags('Users')
@Controller('users')
@UseGuards(AuthGuard)
@ApiBearerAuth()
export class UserController {
  constructor(protected userService: UserService) {}

  @ApiOperation({ summary: 'update user by id' })
  @UseCallQueue(5)
  @Put()
  public async update(
    @RequestUser() user: UserDocument,
    @Body() dto: UpdateUserDTO,
  ): Promise<HttpResponse> {
    const updateResult = await this.userService.updateUserById(user.id, dto);

    if (!updateResult.success) {
      return updateResult;
    }

    return {
      success: true,
      data: extractPublicUserInfo(updateResult.data),
    };
  }
}
