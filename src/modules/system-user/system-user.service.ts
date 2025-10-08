import { Model } from 'mongoose';
import { bcryptHelper, stringUtils } from 'mvc-common-toolkit';

import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';

import { SendMailDTO } from '@modules/comm-gateway/comm-gateway.dto';
import { CommGatewayService } from '@modules/comm-gateway/comm-gateway.service';

import {
  EMAIL_TEMPLATE,
  ENV_KEY,
  GATEWAYS_ACCOUNT,
  URL_PREFIX,
} from '@shared/constants';
import { BaseCRUDService } from '@shared/services/base-crud.service';
import { generateInternalServerResult } from '@shared/utils/operation-result';

import { SystemUser, SystemUserDocument } from './system-user.model';

@Injectable()
export class SystemUserService extends BaseCRUDService implements OnModuleInit {
  protected logger = new Logger(SystemUserService.name);

  constructor(
    @InjectModel(SystemUser.name)
    model: Model<SystemUserDocument>,

    protected configService: ConfigService,
    protected commGatewayService: CommGatewayService,
  ) {
    super(model);
  }

  public async onModuleInit() {
    const existingAdmin = await this.getOne();

    if (!existingAdmin) {
      const randomPassword = stringUtils.generatePassword();
      const hashedPassword = await bcryptHelper.hash(randomPassword, 10);

      const defaultAdminInformation = {
        username: 'admin',
        password: hashedPassword,
        fullName: 'Lego Admin',
      };
      const defaultAdminAddress = this.configService.getOrThrow(
        ENV_KEY.ADMIN_EMAIL_ADDRESS,
      );

      await this.create(defaultAdminInformation);

      const SendMailDTO: SendMailDTO = {
        emailAccount: GATEWAYS_ACCOUNT.EMAIL_ACCOUNT,
        to: defaultAdminAddress,
        subject: 'Forgot Password',
        content: {
          username: defaultAdminInformation.username,
          password: randomPassword,
          newPassword: randomPassword,
          fullName: defaultAdminInformation.fullName,
        },
        emailTemplate: EMAIL_TEMPLATE.PODBRICK_FORGOT,
      };

      const checkSendEmail = await this.commGatewayService.sendEmailService(
        SendMailDTO,
        URL_PREFIX.EMAIL,
      );

      if (!checkSendEmail.success) {
        this.logger.error(`Failed to send email to ${defaultAdminAddress}`);

        return generateInternalServerResult(
          `failed to send email to ${defaultAdminAddress}`,
        );
      }
    }
  }
}
