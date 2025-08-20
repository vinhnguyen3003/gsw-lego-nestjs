import { isEmail } from 'class-validator';

import { Injectable } from '@nestjs/common';

import { BanUnbanUserDto } from '@modules/user/user.dto';
import { UserService } from '@modules/user/user.service';

import { ENTITY_STATUS, ERR_CODE } from '@shared/constants';
import { generateNotFoundResult } from '@shared/utils/operation-result';

@Injectable()
export class UserAdminService {
  constructor(protected userService: UserService) {}

  public async findUserByEmailOrUsername(usernameOrEmail: string) {
    const filter = isEmail(usernameOrEmail)
      ? { email: usernameOrEmail }
      : { username: usernameOrEmail };

    const user = await this.userService.getOne(filter, { forceReload: true });

    return user;
  }

  public async unbanUser(dto: BanUnbanUserDto) {
    const { usernameOrEmail } = dto;

    const user = await this.findUserByEmailOrUsername(usernameOrEmail);

    if (!user) {
      return generateNotFoundResult('user not found', ERR_CODE.USER_NOT_FOUND);
    }

    await this.userService.updateById(user.id, {
      status: ENTITY_STATUS.ACTIVE,
      metadata: {
        ...user.metadata,
        reason: '',
      },
    });

    return {
      success: true,
    };
  }

  public async banUser(dto: BanUnbanUserDto) {
    const {
      usernameOrEmail,
      reason = 'Admin is checking...',
      status = ENTITY_STATUS.SUSPENDED,
    } = dto;

    const user = await this.findUserByEmailOrUsername(usernameOrEmail);

    if (!user) {
      return generateNotFoundResult('user not found', ERR_CODE.USER_NOT_FOUND);
    }

    const updatedUser = await this.userService.updateById(user.id, {
      status,
      metadata: {
        ...user.metadata,
        reason,
      },
    });

    return {
      success: true,
      data: updatedUser.metadata,
    };
  }
}
