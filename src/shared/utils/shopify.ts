export function isValidShopifyOrderGid(gid: string): boolean {
  return /^gid:\/\/shopify\/Order\/\d+$/.test(gid);
}

export function extractShopifyOrderId(gid: string): string | null {
  const match = gid.match(/^gid:\/\/shopify\/Order\/(\d+)$/);

  return match ? match[1] : null;
}
