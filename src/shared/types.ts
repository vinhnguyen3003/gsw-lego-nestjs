import { Request } from 'express';

import { ENTITY_STATUS, ITEM_TYPES } from './constants';

export interface UserAuthProfile {
  id: string;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  birthdate: Date;
  country: string;
  status: ENTITY_STATUS;
  location: string;
  phone: string;
  city: string;
}

export interface HasTimestamp {
  createdAt: Date;
  updatedAt: Date;
}

export interface FindOptions {
  sort: Record<string, number>;
  select: Record<string, number>;
  populate: any[];
  forceReload?: boolean;
}

export interface PaginationResult<T = any> {
  rows: T[];
  total: number;
  limit: number;
  offset: number;
}

export interface AppRequest extends Request {
  id: string;
  user: any;
  partner: any;
}

export interface ItemSeed {
  name: string;
  type: (typeof ITEM_TYPES)[keyof typeof ITEM_TYPES];
  categoryName: string;
  image: { thumbnail: string; display: string };
  tag?: string[];
  metadata?: Record<string, any>;
}

export interface CharacterMetadata {
  skinId: string;
  headId: string;
  legsId: string;
  hatAndHairId: string;
  bodyId: string;
  extraAccessoryId: string;
}

export interface UserAuthSocialProfile {
  provider: string;
  providerUserId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  accessToken?: string;
  refreshToken?: string;
}

export interface ItemCategory {
  name: string;
  metadata: {
    i18n: {
      en: string;
      vi: string;
    };
  };
}

export interface ItemTag {
  name: string;
  metadata: {
    i18n: {
      en: string;
      vi: string;
    };
  };
  categoryName: string[];
}

export interface GraphqlPaginationParams {
  first?: number;
  last?: number;
  after?: string;
  before?: string;
  query?: string;
}

export interface OffsetPaginationParams {
  fromDate?: string;
  toDate?: string;
  limit?: number;
  offset?: number;
  cursorMap?: Map<number, string>;
}

export interface ShopifyShippingAddress {
  firstName: string;
  lastName: string;
  address1: string;
  countryCode: string;
  phone: string;
  city: string;
}

export interface ShopifyOrderPayload {
  variantId: string;
  userEmail: string;
  quantity: number;
  phoneNumber: string;
  shippingAddress: ShopifyShippingAddress;
}

export interface ShopifyInvoicePayload {
  orderId: string;
  userEmail: string;
}
