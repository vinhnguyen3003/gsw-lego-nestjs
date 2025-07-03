import { HttpResponse } from 'mvc-common-toolkit';

import { Body, Controller, Param, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { RequestUser } from '@shared/decorators/request-user';
import { AuthGuard } from '@shared/guards/auth.guard';
import { ApplyRateLimiting } from '@shared/interceptors/rate-limiting.interceptor';
import { extractPublicUserInfo } from '@shared/utils/user';

import { UpdateUserDTO } from './user.dto';
import { UserDocument } from './user.model';
import { UserService } from './user.service';

@ApiTags('Users')
@Controller('users')
@ApiBearerAuth()
export class UserController {
  constructor(protected userService: UserService) {}

  @Put(':userId')
  @ApplyRateLimiting(5)
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'update user by id' })
  public async update(
    @Param('userId') userId: string,
    @RequestUser() currentUser: UserDocument,
    @Body() dto: UpdateUserDTO,
  ): Promise<HttpResponse> {
    const user = await this.userService.updateUserById(
      currentUser.id,
      userId,
      dto,
    );
    const { data } = user;

    if (!user.success) {
      return user;
    }

    return {
      success: true,
      data: extractPublicUserInfo(data),
    };
  }
}
