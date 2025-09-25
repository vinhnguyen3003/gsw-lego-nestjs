import * as crypto from 'crypto';

export const getAllItemTagsByFilterCacheKey = (
  tags: string[],
  groupBy: string,
) => `item_tags:group_by:${groupBy}:tag_id:${tags}`;

export const reconcileOrdersFromShopifyCacheKey = (email: string) =>
  `orders:reconcile:${email}`;

export const productTitleCacheKey = (email: string) =>
  `This is a custom product of ${email}`;

export const buildCacheKey = (
  namespace: string,
  action: string,
  params: Record<string, any>,
): string => `admin:${namespace}:${action}:${JSON.stringify(params)}`;

export const buildPaginateCacheKey = (
  namespace: string,
  filter: Record<string, any>,
  limit: number,
  offset: number,
) => {
  const filterHash = generateFilterHash({ ...filter, limit, offset });
  return `admin:${namespace}:paginate:${filterHash}`;
};
export const ordersLastUpdatedAtCacheKey = () => `shopify:last_updated_at`;
export const cacheAllTagPattern = 'admin:tags:*';
export const cacheAllItemsPattern = 'admin:items:*';

export const generateFilterHash = (filter: any) => {
  return crypto
    .createHash('sha256')
    .update(JSON.stringify(filter || {}))
    .digest('hex');
};
