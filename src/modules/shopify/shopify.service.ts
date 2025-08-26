import {
  AuditService,
  AxiosHttpService,
  HttpResponse,
} from 'mvc-common-toolkit';

import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { ENV_KEY, HEADER_KEY, INJECTION_TOKEN } from '@shared/constants';
import { PaginatedDateTimeDTO } from '@shared/models/pagination.dto';
import { PartnerService } from '@shared/services/partner.service';
import { buildGraphqlPaginationWithDate } from '@shared/utils/graphql-pagination';
import { httpAgent, httpsAgent } from '@shared/utils/http-agent';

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
      '/admin/api/2025-01/graphql.json',
      {
        query,
        variables,
      },
    );

    if (!response.success) {
      return response;
    }

    return response.data;
  }

  public async getListOfOrders(dto: PaginatedDateTimeDTO) {
    const cursorCache = new Map<number, string>();

    const { first, after, query } = buildGraphqlPaginationWithDate({
      ...dto,
      cursorMap: cursorCache,
    });

    const variables = {
      first,
      after,
      query,
    };

    const gqlQuery = `
    query getOrders($first: Int!, $after: String, $query: String) {
      orders(first: $first, after: $after, query: $query) {
        edges {
          cursor
          node {
            id
            name
            createdAt
            displayFinancialStatus
            displayFulfillmentStatus
            totalPriceSet {
              shopMoney {
                amount
                currencyCode
              }
            }
            subtotalPriceSet {
              shopMoney {
                amount
                currencyCode
              }
            }
            email
            shippingAddress {
              address1
              city
              provinceCode
              zip
            }
            lineItems(first: 5) {
              edges {
                node {
                  name
                  quantity
                  sku
                  variant {
                    id
                    title
                  }
                }
              }
            }
          }
        }
        pageInfo {
          hasNextPage
          hasPreviousPage
          startCursor
          endCursor
        }
      }
    }
  `;

    return await this.sendGraphql(gqlQuery, variables);
  }

  public async createOrder(orderInput: any) {
    const gqlMutation = `
    mutation orderCreate($order: OrderCreateOrderInput!, $options: OrderCreateOptionsInput) {
      orderCreate(order: $order, options: $options) {
        userErrors {
          field
          message
        }
        order {
          id
          totalTaxSet {
            shopMoney {
              amount
              currencyCode
            }
          }
          lineItems(first: 5) {
            nodes {
              id
              title
              quantity
              variant {
                id
              }
              taxLines {
                title
                rate
                priceSet {
                  shopMoney {
                    amount
                    currencyCode
                  }
                }
              }
            }
          }
        }
      }
    }
  `;

    return await this.sendGraphql(gqlMutation, orderInput);
  }
}
