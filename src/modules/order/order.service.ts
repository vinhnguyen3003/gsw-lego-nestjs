import { Model } from 'mongoose';
import { OperationResult } from 'mvc-common-toolkit';

import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { PrintifyService } from '@modules/printify/printify.service';
import { ProductService } from '@modules/product/product.service';
import { ShopifyService } from '@modules/shopify/shopify.service';

import { WEBHOOK_TYPE } from '@shared/constants';
import { BaseCRUDService } from '@shared/services/base-crud.service';
import { UserAuthProfile } from '@shared/types';
import {
  generateInternalServerResult,
  generateNotFoundResult,
} from '@shared/utils/operation-result';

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
    maxAttempts = 10,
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
      phoneNumber: dto.shippingAddress.phone,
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

    await this.create({
      externalId: orderId,
      name: createOrderResultData.name,
      financialStatus:
        createOrderResultData.displayFinancialStatus.toLowerCase(),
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

  public async syncShopifyOrdersWithWebhook(type: string, payload: any) {
    switch (type) {
      case WEBHOOK_TYPE.ORDERS_CREATE:
        await this.createFromShopify(payload);
        break;

      case WEBHOOK_TYPE.ORDERS_UPDATED:
      case WEBHOOK_TYPE.ORDERS_PAID:
      case WEBHOOK_TYPE.ORDERS_CANCELLED:
      case WEBHOOK_TYPE.ORDERS_EDITED:
      case WEBHOOK_TYPE.ORDERS_FULFILLED:
      case WEBHOOK_TYPE.ORDERS_RISK_ASSESSMENT_CHANGED:
        await this.updateFromShopify(payload);
        break;

      case WEBHOOK_TYPE.ORDERS_DELETE:
        await this.deleteFromShopify(payload.admin_graphql_api_id);
        break;
      default:
        console.warn(`Unhandled webhook type: ${type}`);
        break;
    }
  }

  public async createFromShopify(payload: any): Promise<OperationResult> {
    try {
      const existing = await this.getOne({
        externalId: payload.admin_graphql_api_id,
      });
      if (existing) {
        return { success: true, data: existing };
      }

      const order = await this.create({
        externalId: payload.admin_graphql_api_id,
        name: payload.name,
        financialStatus: payload.financial_status,
        fulfillmentStatus: payload.fulfillment_status,
        email: payload.email,
        items: {
          id: payload.line_items[0].id,
          title: payload.line_items[0].title,
          quantity: payload.line_items[0].quantity,
        },
        shippingAddress: {
          country_code: payload.shipping_address.country_code,
          first_name: payload.shipping_address.first_name,
          last_name: payload.shipping_address.last_name,
          address1: payload.shipping_address.address1,
          phone: payload.shipping_address.phone,
          city: payload.shipping_address.city,
        },
        // totalPrice: {
        //   amount: payload.shipping_address.total_price_set.shop_money.amount,
        //   currencyCode:
        //     payload.shipping_address.total_price_set.shop_money.currency_code,
        // },
      });

      return { success: true, data: order };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  public async updateFromShopify(payload: any): Promise<OperationResult> {
    try {
      const existing = await this.getOne({
        externalId: payload.admin_graphql_api_id,
      });

      if (!existing) {
        return this.createFromShopify(payload);
      }

      const updated = await this.updateById(existing._id, {
        name: payload.name,
        financialStatus: payload.financial_status,
        fulfillmentStatus: payload.fulfillment_status,
        email: payload.email,
        items: payload.line_items.map((item) => ({
          id: item.id,
          title: item.title,
          quantity: item.quantity,
        })),
        shippingAddress: {
          country_code: payload.shipping_address.country_code,
          first_name: payload.shipping_address.first_name,
          last_name: payload.shipping_address.last_name,
          address1: payload.shipping_address.address1,
          phone: payload.shipping_address.phone,
          city: payload.shipping_address.city,
        },
        totalPrice: {
          amount: payload.shipping_address.total_price_set.shop_money.amount,
          currencyCode:
            payload.shipping_address.total_price_set.shop_money.currency_code,
        },
      });

      return { success: true, data: updated };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  public async deleteFromShopify(id: string): Promise<OperationResult> {
    try {
      const existing = await this.getOne({ externalId: id });
      console.log(
        '🚀 + order.service.ts:269 + OrderService + deleteFromShopify + existing:',
        existing,
      );
      if (!existing) {
        return generateNotFoundResult('Order not found');
      }

      await this.forceDeleteById(existing.id);
      return { success: true, data: existing };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }
}
