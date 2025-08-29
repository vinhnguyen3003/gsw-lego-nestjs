import { AuditService, AxiosHttpService } from 'mvc-common-toolkit';

import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import {
  CreatePrintifyProductDTO,
  UploadImageDTO,
} from '@modules/printify/printify.dto';

import { ENV_KEY, HEADER_KEY, INJECTION_TOKEN } from '@shared/constants';
import { PartnerService } from '@shared/services/partner.service';
import { httpAgent, httpsAgent } from '@shared/utils/http-agent';
import { generateInternalServerResult } from '@shared/utils/operation-result';
import {
  DEFAULT_PRINTIFY_BLUEPRINT,
  DEFAULT_PRINTIFY_PROVIDER,
  DEFAULT_PRODUCT_BASE_ID,
  DEFAULT_SHOP,
} from '@shared/utils/printify';
import { normalizeDTO } from '@shared/utils/string-case';

@Injectable()
export class PrintifyService extends PartnerService {
  protected logger = new Logger(PrintifyService.name);

  constructor(
    @Inject(INJECTION_TOKEN.HTTP_SERVICE)
    protected httpService: AxiosHttpService,

    @Inject(INJECTION_TOKEN.AUDIT_SERVICE)
    protected auditService: AuditService,

    protected configService: ConfigService,
  ) {
    super(httpService, auditService);
  }

  protected get partnerServerUrl(): string {
    return this.configService.getOrThrow<string>(ENV_KEY.PRINTIFY_URL);
  }

  protected partnerRequestOption() {
    const headers = {
      [HEADER_KEY.AUTHORIZATION]: `Bearer ${this.configService.getOrThrow(
        ENV_KEY.PRINTIFY_ACCESS_TOKEN,
      )}`,
    };

    return {
      headers,
      httpAgent,
      httpsAgent,
    };
  }

  public getListOfBlueprints() {
    return this.sendToPartner('get', '/catalog/blueprints.json');
  }

  public getListOfProviders() {
    return this.sendToPartner('get', '/catalog/print_providers.json');
  }

  public getListOfShops() {
    return this.sendToPartner('get', '/shops.json');
  }

  public async getBaseProduct() {
    const response = await this.sendToPartner(
      'get',
      `/shops/${DEFAULT_SHOP.id}/products/${DEFAULT_PRODUCT_BASE_ID}.json`,
    );

    return response.data;
  }

  public createProduct(dto: CreatePrintifyProductDTO) {
    const payload = normalizeDTO(dto);

    const body = {
      blueprint_id: DEFAULT_PRINTIFY_BLUEPRINT.id,
      print_provider_id: DEFAULT_PRINTIFY_PROVIDER.id,
      ...payload,
    };

    return this.sendToPartner(
      'post',
      `/shops/${DEFAULT_SHOP.id}/products.json`,
      { ...body },
    );
  }

  public publishProducintIntoOrder(productId: string) {
    return this.sendToPartner(
      'post',
      `/shops/${DEFAULT_SHOP.id}/products/${productId}/publish.json`,
      {
        title: true,
        description: true,
        images: true,
        variants: true,
        tags: true,
        keyFeatures: true,
        shipping_template: true,
      },
    );
  }

  public uploadImage(dto: UploadImageDTO) {
    return this.sendToPartner('post', '/uploads/images.json', {
      file_name: dto.fileName,
      contents: dto.contents,
    });
  }

  public async getProductById(productId: string) {
    const res = await this.sendToPartner(
      'get',
      `/shops/${DEFAULT_SHOP.id}/products/${productId}.json`,
    );

    if (!res.success) {
      return generateInternalServerResult('Failed to get product by id');
    }

    return {
      success: true,
      data: res.data,
    };
  }
}
