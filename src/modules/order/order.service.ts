import { OperationResult } from 'mvc-common-toolkit';

import { Injectable } from '@nestjs/common';

import { PrintifyService } from '@modules/printify/printify.service';
import { ProductService } from '@modules/product/product.service';
import { ShopifyService } from '@modules/shopify/shopify.service';

import { UserAuthProfile } from '@shared/types';
import { generateInternalServerResult } from '@shared/utils/operation-result';

import { PlaceOrderDTO } from './order.dto';

@Injectable()
export class OrderService {
  constructor(
    protected shopifyService: ShopifyService,
    protected printifyService: PrintifyService,
    protected productService: ProductService,
  ) {}

  protected async waitForExternalShopifyProductId(
    printifyProductId: string,
    maxAttempts = 8,
    initialDelayMs = 500,
  ): Promise<string | null> {
    let delayMs = initialDelayMs;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      const viewPrintifyProductResult =
        await this.printifyService.getProductById(printifyProductId);

      if (viewPrintifyProductResult.success) {
        const externalId = viewPrintifyProductResult.data?.external?.id;
        if (externalId) {
          return externalId;
        }
      }

      await new Promise((resolve) => setTimeout(resolve, delayMs));
      delayMs = Math.min(delayMs * 2, 10000);
    }

    return null;
  }

  public async placeOrder(
    user: UserAuthProfile,
    dto: PlaceOrderDTO,
  ): Promise<OperationResult> {
    const createProductResult = await this.productService.createProduct(
      dto,
      user,
    );

    if (!createProductResult.success) {
      return createProductResult;
    }

    console.log(createProductResult.data);

    const { productId, printifyProductId } = createProductResult.data;

    const publishProductResult =
      await this.productService.publishProductToShopify(
        productId,
        printifyProductId,
      );

    if (!publishProductResult.success) {
      return generateInternalServerResult('Failed to publish product');
    }

    console.log(publishProductResult?.data);

    const shopifyProductId =
      await this.waitForExternalShopifyProductId(printifyProductId);

    if (!shopifyProductId) {
      return generateInternalServerResult('Shopify product not ready');
    }

    const getShopifyProductVariantIdResult =
      await this.shopifyService.getShopifyProductVariantIdByPrintifyProductId(
        shopifyProductId,
      );

    if (!getShopifyProductVariantIdResult.success) {
      return generateInternalServerResult(
        'Failed to get shopify product variant id',
      );
    }

    console.log(getShopifyProductVariantIdResult?.data);

    const { id: shopifyProductVariantId } =
      getShopifyProductVariantIdResult.data;

    const createOrderResult = await this.shopifyService.createOrder({
      variantId: shopifyProductVariantId,
      quantity: dto.quantity || 1,
      userEmail: user.email,
      phoneNumber: '0909090909',
    });

    if (!createOrderResult.success) {
      return generateInternalServerResult('Failed to create order');
    }

    const orderId = createOrderResult.data.id;

    const sendInvoiceResult = await this.shopifyService.sendInvoice({
      orderId,
      emailPayload: {
        to: user.email,
        from: 'Admin PodBrick <salesmodel@example.com>',
        subject: `Invoice #${orderId}`,
        customMessage: `Thank you for your order #${orderId}`,
      },
    });

    if (!sendInvoiceResult.success) {
      return generateInternalServerResult('Failed to send invoice');
    }

    return {
      success: true,
      data: createOrderResult.data,
    };
  }
}
