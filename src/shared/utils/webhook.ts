import * as crypto from 'crypto';

export const verifyShopifyWebhook = (
  rawBody: string,
  hmacHeader: string,
  secretKey: string,
): boolean => {
  const digest = crypto
    .createHmac('sha256', secretKey)
    .update(rawBody, 'utf8')
    .digest('base64');

  return crypto.timingSafeEqual(Buffer.from(digest), Buffer.from(hmacHeader));
};
