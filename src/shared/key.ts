export const variantCachekey = (limit: number, offset: number) =>
  `variant-${limit}-${offset}`;

export const productCachekey = (limit: number, offset: number) =>
  `product-${limit}-${offset}`;

export const productTitleCacheKey = (email: string) =>
  `Sản phẩm custom của ${email}`;

export const reconcileOrdersFromShopifyCacheKey = (email: string) =>
  `reconcile:orders:${email}`;
