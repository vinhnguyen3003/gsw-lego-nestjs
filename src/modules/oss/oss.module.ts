import { AlibabaCloudGateway } from 'mvc-common-toolkit';

import { Module, Provider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { ENV_KEY } from '@shared/constants';

export const OSS_GATEWAY = Symbol.for('OSS_GATEWAY');

const ossProvider: Provider = {
  provide: OSS_GATEWAY,
  useFactory: (configService: ConfigService) => {
    const ossGateway = new AlibabaCloudGateway({
      accessKey: configService.getOrThrow(ENV_KEY.OSS_ACCESS_KEY),
      secret: configService.getOrThrow(ENV_KEY.OSS_SECRET),
      oss: {
        bucketName: configService.getOrThrow(ENV_KEY.OSS_BUCKET_NAME),
        region: configService.getOrThrow(ENV_KEY.OSS_REGION),
      },
      endpoint: 'https://sts.ap-southeast-7.aliyuncs.com',
      apiVersion: '2015-04-01',
      sts: {
        roleArn: configService.getOrThrow(ENV_KEY.OSS_ROLE_ARN),
      },
    });

    return ossGateway;
  },
  inject: [ConfigService],
};

@Module({
  providers: [ossProvider],
  exports: [ossProvider],
})
export class OssModule {}
