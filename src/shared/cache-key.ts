export const getAllItemTagsByFilterCacheKey = (
  tags: string[],
  groupBy: string,
) => `item_tags:group_by:${groupBy}:tag_id:${tags}`;

export const cacheAllTagPattern = 'item_tags:*';

export const reconcileOrdersFromShopifyCacheKey = (email: string) =>
  `orders:reconcile:${email}`;
