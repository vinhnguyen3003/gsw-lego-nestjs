import * as crypto from 'crypto';

export const cacheAllTagPattern = 'admin:tags:*';
export const cacheAllItemsPattern = 'admin:items:*';
export const cacheAllItemsTagsPattern = 'item_tags:group_by:*';

export const generateFilterHash = (filter: any) => {
  return crypto
    .createHash('sha256')
    .update(JSON.stringify(filter || {}))
    .digest('hex');
};

export const getAllItemTagsByFilterCacheKey = (
  tags: string[],
  groupBy: string,
) => `item_tags:group_by:${groupBy}:tag_id:${tags}`;

export const reconcileOrdersFromShopifyCacheKey = (email: string) =>
  `orders:reconcile:${email}`;

export const productTitleCacheKey = (email: string) =>
  `This is a custom product of ${email}`;

export const ordersLastUpdatedAtCacheKey = () => `shopify:last_updated_at`;

export const viewTotalOrdersStatisticsCacheKey = (filterHash: string) =>
  `orders:stats:${filterHash}`;

export const processingLockOrderCacheKey = (orderId: string) =>
  `orders:processing_lock:${orderId}`;
