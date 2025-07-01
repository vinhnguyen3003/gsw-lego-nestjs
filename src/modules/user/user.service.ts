import { Model } from 'mongoose';
import {
  AuditService,
  CacheService,
  OperationResult,
} from 'mvc-common-toolkit';

import { HttpStatus, Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';

import { CheckValidationDTO } from '@modules/auth/auth.dto';

import { ERR_CODE, INJECTION_TOKEN } from '@shared/constants';
import { BaseCRUDService } from '@shared/services/base-crud.service';

import { User, UserDocument } from './user.model';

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
        { forceReload: true },
      );

      if (foundDuplicatedEmail) {
        return {
          success: false,
          message: 'email already exists',
          code: ERR_CODE.EMAIL_ALREADY_EXISTED,
          httpCode: HttpStatus.CONFLICT,
        };
      }
    }

    if (data.username) {
      const foundDuplicatedUsername = await this.getOne(
        {
          username: data.username.toLowerCase(),
        },
        { forceReload: true },
      );

      if (foundDuplicatedUsername) {
        return {
          success: false,
          message: 'username already exists',
          code: ERR_CODE.USERNAME_ALREADY_EXISTED,
          httpCode: HttpStatus.CONFLICT,
        };
      }
    }

    return {
      success: true,
    };
  }
}
