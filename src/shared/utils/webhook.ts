import * as crypto from 'crypto';

import {
  SHOPIFY_FINANCIAL_STATUS,
  SHOPIFY_FULFILLMENT_STATUS,
} from '@shared/constants';

export const isShopifyWebhookValid = (
  rawBody: Buffer,
  hmacHeader: string,
  secretKey: string,
): boolean => {
  if (!hmacHeader || !secretKey) return false;

  const generatedBase64 = crypto
    .createHmac('sha256', secretKey.trim())
    .update(rawBody)
    .digest('base64');

  const genBuf = Buffer.from(generatedBase64, 'base64');
  const hdrBuf = Buffer.from(hmacHeader.trim(), 'base64');

  if (genBuf.length !== hdrBuf.length) return false;
  return crypto.timingSafeEqual(genBuf, hdrBuf);
};

export const isWebhookOutdated = (
  existing: any,
  webhookTime: Date,
): boolean => {
  if (!existing.webhookUpdatedAt && !existing.updatedAt) {
    return false;
  }

  const lastUpdated = existing.webhookUpdatedAt || existing.updatedAt;
  return new Date(lastUpdated) >= webhookTime;
};

export const shouldSoftDelete = (payload: any): boolean => {
  return (
    payload.cancelled_at !== null ||
    payload.financial_status === 'voided' ||
    payload.fulfillment_status === 'cancelled' ||
    false
  );
};

export const extractTotalPrice = (payload: any): any => {
  const sources = [
    payload.total_price_set?.shop_money,
    payload.shipping_address?.total_price_set?.shop_money,
    payload.current_total_price_set?.shop_money,
  ].filter(Boolean);

  if (sources.length === 0) {
    return null;
  }

  const priceData = sources[0];
  return {
    amount: parseFloat(priceData.amount) || 0,
    currencyCode: priceData.currency_code || 'USD',
  };
};

export const buildOrderData = (payload: any, webhookTime: Date): any => {
  if (!payload.admin_graphql_api_id) {
    throw new Error('Missing required field: admin_graphql_api_id');
  }

  return {
    externalId: payload.admin_graphql_api_id,
    name: payload.name || `#${payload.order_number || payload.id}`,
    financialStatus:
      payload.financial_status?.toLowerCase() ||
      SHOPIFY_FINANCIAL_STATUS.PENDING,
    fulfillmentStatus:
      payload.fulfillment_status?.toLowerCase() ||
      SHOPIFY_FULFILLMENT_STATUS.FULFILLED,
    email: payload.email,
    items: Array.isArray(payload.line_items)
      ? payload.line_items.map((item, index) => ({
          id: item.id,
          title: item.title || `Item ${index + 1}`,
          quantity: item.quantity || 1,
          image: item.image || {},
          variant: item.variant || {},
        }))
      : [],
    shippingAddress: payload.shipping_address
      ? {
          countryCode: payload.shipping_address.country_code || '',
          firstName: payload.shipping_address.first_name || '',
          lastName: payload.shipping_address.last_name || '',
          address1: payload.shipping_address.address1 || '',
          phone: payload.shipping_address.phone || '',
          city: payload.shipping_address.city || '',
          zip: payload.shipping_address.zip || '',
        }
      : null,
    totalPrice: extractTotalPrice(payload),
    webhookUpdatedAt: webhookTime,
    lastWebhookType: payload._webhook_type || 'unknown',
    shopifyCreatedAt: payload.created_at ? new Date(payload.created_at) : null,
    shopifyUpdatedAt: payload.updated_at ? new Date(payload.updated_at) : null,
    cancelledAt: payload.cancelled_at ? new Date(payload.cancelled_at) : null,
  };
};
