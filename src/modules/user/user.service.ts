import { Model } from 'mongoose';
import {
  AuditService,
  CacheService,
  ErrorLog,
  OperationResult,
  stringUtils,
} from 'mvc-common-toolkit';

import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';

import { CheckValidationDTO } from '@modules/auth/auth.dto';

import { APP_ACTION, ERR_CODE, INJECTION_TOKEN } from '@shared/constants';
import { BaseCRUDService } from '@shared/services/base-crud.service';
import {
  generateBadRequestResult,
  generateConflictResult,
  generateForbiddenResult,
  generateInternalServerResult,
  generateNotFoundResult,
} from '@shared/utils/operation-result';
import { isValidDate } from '@shared/utils/validation';

import { UpdateUserDTO } from './user.dto';
import { User } from './user.model';

@Injectable()
export class UserService extends BaseCRUDService {
  protected logger = new Logger(UserService.name);

  constructor(
    @InjectModel(User.name)
    model: Model<User>,

    @Inject(INJECTION_TOKEN.AUDIT_SERVICE)
    protected auditService: AuditService,

    @Inject(INJECTION_TOKEN.REDIS_SERVICE)
    protected cacheService: CacheService,

    protected configService: ConfigService,
  ) {
    super(model);
  }

  public async verifyUserUniqueness(
    data: CheckValidationDTO,
  ): Promise<OperationResult> {
    if (data.email) {
      const foundDuplicatedEmail = await this.getOne(
        {
          email: data.email.toLowerCase(),
        },
        { forceReload: true, select: { _id: 1 } },
      );

      if (foundDuplicatedEmail) {
        return generateConflictResult(
          'email already exists',
          ERR_CODE.EMAIL_ALREADY_EXISTED,
        );
      }
    }

    if (data.username) {
      const foundDuplicatedUsername = await this.getOne(
        {
          username: data.username.toLowerCase(),
        },
        { forceReload: true, select: { _id: 1 } },
      );

      if (foundDuplicatedUsername) {
        return generateConflictResult(
          'username already exists',
          ERR_CODE.USERNAME_ALREADY_EXISTED,
        );
      }
    }

    return {
      success: true,
    };
  }

  public async updateUserById(
    userId: string,
    currentUserId: string,
    dto: UpdateUserDTO,
  ): Promise<OperationResult> {
    try {
      if (userId !== currentUserId) {
        return generateForbiddenResult(
          'you do not have permission to update this user',
        );
      }

      const {
        password,
        status,
        isVerified,
        username,
        token,
        createdAt,
        updatedAt,
        __v,
        ...updateData
      } = dto as any;

      if (!isValidDate(updateData.birthdate)) {
        return generateBadRequestResult(
          'birthdate is invalid',
          ERR_CODE.BIRTHDATE_INVALID,
        );
      }

      const updatedUser = await this.updateById(userId, { $set: updateData });

      if (!updatedUser) {
        return generateNotFoundResult(
          'user not found or update failed',
          ERR_CODE.USER_NOT_FOUND,
        );
      }

      return {
        success: true,
        data: updatedUser,
      };
    } catch (error) {
      this.logger.error(error.message, error.stack);

      this.auditService.emitLog(
        new ErrorLog({
          logId: stringUtils.generateRandomId(),
          message: error.message,
          action: APP_ACTION.UPDATE_USER,
        }),
      );

      return generateInternalServerResult(
        error.message,
        ERR_CODE.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
