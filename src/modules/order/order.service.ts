import { Model } from 'mongoose';
import { OperationResult } from 'mvc-common-toolkit';

import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { PrintifyService } from '@modules/printify/printify.service';
import { ProductService } from '@modules/product/product.service';
import { ShopifyService } from '@modules/shopify/shopify.service';

import { BaseCRUDService } from '@shared/services/base-crud.service';
import { UserAuthProfile } from '@shared/types';
import { generateInternalServerResult } from '@shared/utils/operation-result';

import { PlaceOrderDTO } from './order.dto';
import { Order, OrderDocument } from './order.model';

@Injectable()
export class OrderService extends BaseCRUDService {
  protected logger = new Logger(OrderService.name);

  constructor(
    @InjectModel(Order.name)
    model: Model<OrderDocument>,

    protected shopifyService: ShopifyService,
    protected printifyService: PrintifyService,
    protected productService: ProductService,
  ) {
    super(model);
  }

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
      return generateInternalServerResult('Failed to create product');
    }

    const { productId, printifyProductId } = createProductResult.data;

    const publishProductResult =
      await this.productService.publishProductToShopify(
        productId,
        printifyProductId,
      );

    if (!publishProductResult.success) {
      return generateInternalServerResult('Failed to publish product');
    }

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

    const { id: shopifyProductVariantId } =
      getShopifyProductVariantIdResult.data;

    const createOrderResult = await this.shopifyService.createOrder({
      variantId: shopifyProductVariantId,
      quantity: dto.quantity || 1,
      userEmail: user.email,
      phoneNumber: '0909090909',
      shippingAddress: {
        firstName: dto.shippingAddress.firstName,
        lastName: dto.shippingAddress.lastName,
        address1: dto.shippingAddress.address,
        countryCode: dto.shippingAddress.countryCode,
        phone: dto.shippingAddress.phone,
        city: dto.shippingAddress.city,
      },
    });

    if (!createOrderResult.success) {
      return generateInternalServerResult('Failed to create order');
    }

    const createOrderResultData = createOrderResult.data;
    const orderId = createOrderResultData.id;

    await this.model.create({
      externalId: orderId,
      name: createOrderResultData.name,
      fulfillmentStatus:
        createOrderResultData.displayFulfillmentStatus.toLowerCase(),
      totalPrice: {
        amount: createOrderResultData.totalPriceSet.shopMoney.amount,
        currencyCode:
          createOrderResultData.totalPriceSet.shopMoney.currencyCode,
      },
      shippingAddress: createOrderResultData.shippingAddress,
      items: [createOrderResultData.lineItems.nodes[0]],
      email: createOrderResultData.email,
    });

    const sendInvoiceResult = await this.shopifyService.sendInvoice({
      orderId,
      userEmail: user.email,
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
