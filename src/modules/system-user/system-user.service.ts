import { Model } from 'mongoose';
import { bcryptHelper, stringUtils } from 'mvc-common-toolkit';

import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';

import { BaseCRUDService } from '@shared/services/base-crud.service';

import { SystemUser } from './system-user.model';

@Injectable()
export class SystemUserService extends BaseCRUDService implements OnModuleInit {
  protected logger = new Logger(SystemUserService.name);

  constructor(
    protected configService: ConfigService,

    @InjectModel(SystemUser.name) model: Model<any, any>,
  ) {
    super(model);
  }

  public async onModuleInit() {
    const existingAdmin = await this.getOne();
    if (!existingAdmin) {
      const randomPassword = stringUtils.generatePassword();
      const hashedPassword = await bcryptHelper.hash(randomPassword, 10);

      await this.create({
        username: 'admin',
        password: hashedPassword,
        fullName: 'Lego Admin',
      });
    }
  }
}
