import { Injectable } from '@nestjs/common';

import { UserService } from '@modules/user/user.service';

import { ENTITY_STATUS, ERR_CODE } from '@shared/constants';
import { generateNotFoundResult } from '@shared/utils/operation-result';

import { BanUnbanUserDTO } from '../dtos/user-admin.dto';

@Injectable()
export class UserAdminService {
  constructor(protected userService: UserService) {}

  public async unbanUser(dto: BanUnbanUserDTO) {
    const user = await this.userService.getById(dto.userId);

    if (!user) {
      return generateNotFoundResult('User not found', ERR_CODE.USER_NOT_FOUND);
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

  public async banUser(dto: BanUnbanUserDTO) {
    const user = await this.userService.getById(dto.userId);

    if (!user) {
      return generateNotFoundResult('User not found', ERR_CODE.USER_NOT_FOUND);
    }

    const {
      reason = 'Admin is checking...',
      status = ENTITY_STATUS.SUSPENDED,
    } = dto;

    const updatedUser = await this.userService.updateById(user.id, {
      status,
      metadata: {
        ...user.metadata,
        reason,
      },
    });

    return {
      success: true,
      data: {
        status: updatedUser.status,
        reason: updatedUser.metadata.reason,
      },
    };
  }
}
