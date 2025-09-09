export const getAllItemTagsByFilterCacheKey = (
  tags: string[],
  groupBy: string,
) => `item_tags:group_by:${groupBy}:tag_id:${tags}`;

export const reconcileOrdersFromShopifyCacheKey = (email: string) =>
  `orders:reconcile:${email}`;

export const productTitleCacheKey = (email: string) =>
  `This is a custom product of ${email}`;

export const ordersLastUpdatedAtCacheKey = () => `shopify:last_updated_at`;
export const cacheAllTagPattern = 'item_tags:*';
