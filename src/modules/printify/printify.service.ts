import { AuditService, AxiosHttpService } from 'mvc-common-toolkit';

import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import {
  CreatePrintifyProductDTO,
  GetListOfProdcutsByShopIdDTO,
  GetListOfVariantsDTO,
} from '@modules/order/order.dto';

import { ENV_KEY, HEADER_KEY, INJECTION_TOKEN } from '@shared/constants';
import { PartnerService } from '@shared/services/partner.service';
import { httpAgent, httpsAgent } from '@shared/utils/http-agent';
import { normalizePrintifyPaginateResult } from '@shared/utils/printify';
import { normalizeDto } from '@shared/utils/string-case';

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

  public getListOfVariants(dto: GetListOfVariantsDTO) {
    return this.sendToPartner(
      'get',
      `/catalog/blueprints/${dto.blueprintId}/print_providers/${dto.providerId}/variants.json`,
    );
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

  public async getListOfProductsByShopId(dto: GetListOfProdcutsByShopIdDTO) {
    const { limit, page } = normalizePrintifyPaginateResult(dto);

    const response = await this.sendToPartner(
      'get',
      `/shops/${dto.shopId}/products.json`,
      {
        limit,
        page,
      },
    );

    console.log('length', response.data.data.length);
    console.log('response', response.data);

    return response.data;

    return {
      rows: response.data.data,
      total: response.data.total,
      limit: dto.limit,
      offset: dto.offset,
    };
  }

  public createProduct(shopId: string, dto: CreatePrintifyProductDTO) {
    const payload = normalizeDto(dto);

    return this.sendToPartner('post', `/shops/${shopId}/products.json`, {
      payload,
    });
  }
}
