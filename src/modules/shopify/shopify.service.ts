import {
  AuditService,
  AxiosHttpService,
  HttpResponse,
} from 'mvc-common-toolkit';

import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { PaginateListOfOrdersDTO } from '@modules/order/order.dto';

import {
  ENV_KEY,
  HEADER_KEY,
  INJECTION_TOKEN,
  SHOPIFY_FINANCIAL_STATUS,
  SHOPIFY_FULFILLMENT_STATUS,
} from '@shared/constants';
import { PartnerService } from '@shared/services/partner.service';
import { ShopifyInvoicePayload, ShopifyOrderPayload } from '@shared/types';
import {
  buildGraphqlPaginationWithDate,
  buildGraphqlQuery,
} from '@shared/utils/graphql-query';
import { httpAgent, httpsAgent } from '@shared/utils/http-agent';
import {
  generateEmptyPaginationResult,
  generateInternalServerResult,
} from '@shared/utils/operation-result';

@Injectable()
export class ShopifyService extends PartnerService {
  protected logger = new Logger(ShopifyService.name);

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
    return this.configService.getOrThrow<string>(ENV_KEY.SHOPIFY_URL);
  }

  protected partnerRequestOption() {
    const headers = {
      [HEADER_KEY.SHOPIFY_ACCESS_TOKEN]: this.configService.getOrThrow(
        ENV_KEY.SHOPIFY_ACCESS_TOKEN,
      ),
      'Content-Type': 'application/json',
    };

    return {
      headers,
      httpAgent,
      httpsAgent,
    };
  }

  protected async sendGraphql(
    query: string,
    variables?: Record<string, any>,
  ): Promise<HttpResponse> {
    const response = await this.sendToPartner(
      'post',
      '/admin/api/2025-07/graphql.json',
      {
        query,
        variables,
      },
    );

    if (!response.success) {
      return response;
    }

    return {
      success: true,
      data: response.data.data,
    };
  }

  public async getListOfOrders(email?: string) {
    const query = email ? `email:${email}` : undefined;

    const variables = {
      first: 250,
      query,
    };

    const gqlQuery = `
    query getOrders($first: Int!, $query: String) {
      orders(
        first: $first, 
        query: $query, 
        sortKey: CREATED_AT, 
        reverse: true
      ) {
        edges {
          node {
            id
            name
            displayFinancialStatus
            displayFulfillmentStatus
            totalPriceSet { shopMoney { amount currencyCode } }
            email
            shippingAddress { firstName lastName address1 city countryCode phone }
            lineItems(first: 5) {
              edges {
                node { 
                  id
                  title
                  quantity
                  image { url }
                  variant {
                    id
                    position
                    selectedOptions { name value }
                  }
                } 
              }
            }
          }
        }
      }
    }
  `;

    const response = await this.sendGraphql(gqlQuery, variables);
    if (!response.success) return [];

    return response.data.orders?.edges.map((e: any) => e.node) || [];
  }

  public async createOrder(payload: ShopifyOrderPayload) {
    const order = {
      lineItems: [
        {
          variantId: payload.variantId,
          quantity: payload.quantity,
        },
      ],
      email: payload.userEmail,
      financialStatus: SHOPIFY_FINANCIAL_STATUS.PENDING.toLowerCase(),
      fulfillmentStatus: SHOPIFY_FULFILLMENT_STATUS.FULFILLED.toLowerCase(),
      shippingAddress: {
        firstName: payload.shippingAddress.firstName,
        lastName: payload.shippingAddress.lastName,
        address1: payload.shippingAddress.address1,
        countryCode: payload.shippingAddress.countryCode,
        phone: payload.shippingAddress.phone,
        city: payload.shippingAddress.city,
      },
    };

    // TODO - update DTO orderInput here
    const variables = {
      order,
      //NOTE - if do not want to send confirmation mail, remove options here
      options: {
        sendReceipt: true,
        sendFulfillmentReceipt: true,
      },
    };

    const gqlMutation = `
    mutation orderCreate($order: OrderCreateOrderInput!, $options: OrderCreateOptionsInput) {
      orderCreate(order: $order, options: $options) {
        userErrors {
          field
          message
        }
        order {
          id
          name
          email
          displayFinancialStatus
          displayFulfillmentStatus
          totalPriceSet { shopMoney { amount currencyCode } }
          shippingAddress { firstName lastName address1 city countryCode phone }
          lineItems(first: 1) {
            nodes {
              id
              title
              quantity
              image { url }
              variant {
                id
                position
                selectedOptions { name value }
              }
            }
          }
        }
      }
    }
  `;

    const response = await this.sendGraphql(gqlMutation, variables);
    if (!response.success) {
      return generateEmptyPaginationResult();
    }

    const responseData = response.data;
    const createdOrder = responseData.orderCreate?.order || {};

    return {
      success: true,
      data: createdOrder,
    };
  }

  public async getShopifyProductVariantIdByPrintifyProductId(
    productId: string,
  ) {
    const variables = {
      query: `product_id:${productId}`,
    };

    const gqlQuery = `
      query ProductVariantsList($query: String) {
        productVariants(first: 1, query: $query) {
          nodes { 
            id
            title
          } 
        } 
      }
    `;

    const response = await this.sendGraphql(gqlQuery, variables);
    if (!response.success) {
      return generateInternalServerResult(
        'Failed to get shopify product variant id',
      );
    }

    const responseData = response.data;
    const node = responseData.productVariants?.nodes[0] || {};

    return {
      success: true,
      data: node,
    };
  }

  public async sendInvoice(payload: ShopifyInvoicePayload) {
    const variables = {
      orderId: payload.orderId,
      email: {
        to: payload.userEmail,
        subject: `Invoice #${payload.orderId}`,
        customMessage: `Thank you for your order #${payload.orderId}`,
      },
    };

    const gqlMutation = `
    mutation OrderInvoiceSend($orderId: ID!, $email: EmailInput) {
      orderInvoiceSend(id: $orderId, email: $email) {
        order { id }
        userErrors { field message }
      }
    }
  `;

    const response = await this.sendGraphql(gqlMutation, variables);

    if (!response.success) {
      return generateInternalServerResult(
        'Failed to send invoice',
        response.message,
      );
    }

    const responseData = response.data;
    const createdOrder = responseData.orderInvoiceSend?.order || {};

    return {
      success: true,
      data: createdOrder,
    };
  }
}
