export const variantCachekey = (limit: number, offset: number) =>
  `variant-${limit}-${offset}`;

export const productCachekey = (limit: number, offset: number) =>
  `product-${limit}-${offset}`;

export const productTitleKey = (email: string) =>
  `Sản phẩm custom của ${email}`;
