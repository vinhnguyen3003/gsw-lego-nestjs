import { Model } from 'mongoose';
import { OperationResult } from 'mvc-common-toolkit';

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { PrintifyService } from '@modules/printify/printify.service';

import { ENTITY_STATUS, PRODUCT_STATUS } from '@shared/constants';
import { productTitleKey } from '@shared/key';
import { BaseCRUDService } from '@shared/services/base-crud.service';
import { UserAuthProfile } from '@shared/types';
import {
  generateBadRequestResult,
  generateInternalServerResult,
} from '@shared/utils/operation-result';
import {
  extractEnabledVariants,
  formatVariantPrice,
} from '@shared/utils/printify';

import { CreateProductDTO } from './product.dto';
import { Product } from './product.model';

@Injectable()
export class ProductService extends BaseCRUDService {
  constructor(
    protected printifyService: PrintifyService,

    @InjectModel(Product.name)
    model: Model<Product>,
  ) {
    super(model);
  }

  public async getVariantFromProduct() {
    const products = await this.printifyService.getBaseProduct();

    return extractEnabledVariants(products);
  }

  public async createProduct(
    dto: CreateProductDTO,
    user: UserAuthProfile,
  ): Promise<OperationResult> {
    const variant = await this.getVariantFromProduct();

    const variantDetail = variant.variants.find((v) => v.id === dto.variantId);

    const productData = {
      title: productTitleKey(user.email),
      variants: [
        {
          id: dto.variantId,
          price: formatVariantPrice(variantDetail.price),
          isEnabled: true,
        },
      ],
      printAreas: [
        {
          variantIds: [dto.variantId],
          placeholders: [
            {
              position: dto.position,
              images: [
                {
                  id: dto.imageId,
                  x: 0.5,
                  y: 0.5,
                  scale: 1,
                  angle: 0,
                },
              ],
            },
          ],
        },
      ],
    };

    const createInternalProduct = await this.create({
      userId: user.id,
      productData,
    });

    const createPrintifyProductRes =
      await this.printifyService.createProduct(productData);

    if (!createPrintifyProductRes.success) {
      await this.updateById(createInternalProduct.id, {
        status: PRODUCT_STATUS.FAILED,
      });

      return generateBadRequestResult(
        createPrintifyProductRes.message,
        createPrintifyProductRes.code,
      );
    }

    await this.updateById(createInternalProduct.id, {
      externalProductId: createPrintifyProductRes.data.id,
      status: PRODUCT_STATUS.ACTIVE,
    });

    return {
      success: true,
      data: {
        productId: createInternalProduct.id,
        printifyProductId: createPrintifyProductRes.data.id,
      },
    };
  }

  public async publishProduct(productId: string, printifyProductId: string) {
    const publishProductRes =
      await this.printifyService.publishProductIntoOrder(printifyProductId);

    if (!publishProductRes.success) {
      return generateInternalServerResult(
        'Failed to publish product',
        publishProductRes.message,
      );
    }

    await this.updateById(productId, {
      status: ENTITY_STATUS.ACTIVE,
    });

    return {
      success: true,
    };
  }
}
