import * as crypto from 'crypto';

export const verifyShopifyWebhook = (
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
