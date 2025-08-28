import { Injectable } from '@nestjs/common';

import { PrintifyService } from '@modules/printify/printify.service';

import { mapVariantWithOptions } from '@shared/utils/printify';

@Injectable()
export class ProductService {
  constructor(protected printifyService: PrintifyService) {}

  public async getVariantFromProduct() {
    const products = await this.printifyService.getBaseProduct();

    return mapVariantWithOptions(products);
  }
}
