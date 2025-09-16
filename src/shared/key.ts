import * as crypto from 'crypto';

export const generateFilterHash = (filter: any) => {
  return crypto
    .createHash('sha256')
    .update(JSON.stringify(filter || {}))
    .digest('hex');
};

export const variantCachekey = (limit: number, offset: number) =>
  `variant-${limit}-${offset}`;

export const productCachekey = (limit: number, offset: number) =>
  `product-${limit}-${offset}`;

export const reconcileOrdersFromShopifyCacheKey = (email: string) =>
  `orders:reconcile:${email}`;

export const viewTotalOrdersStatisticsCacheKey = (filterHash: string) =>
  `orders:stats:${filterHash}`;

export const productTitleKey = (email: string) =>
  `This is a custom product of ${email}`;
