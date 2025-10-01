import { Request } from 'express';

import { FileExportDTO } from '@modules/file-export/file-export.dto';

import { ENTITY_STATUS, FILE_EXPORT_TYPE, USER_LABEL } from './constants';
import { PaginationDTO } from './models/pagination.dto';

export interface UserAuthProfile {
  id: string;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  birthdate: Date;
  country: string;
  status: ENTITY_STATUS;
  hasPassword: boolean;
  location: string;
  phone: string;
  city: string;
  note: string;
  label: USER_LABEL;
}

export interface SystemUserAuthProfile {
  id: string;
  username: string;
  fullName: string;
  status: ENTITY_STATUS;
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
  categoryName: string;
  image: { thumbnail: string; display: string };
  tagName?: string[];
  metadata?: Record<string, any>;
}

export interface CharacterMetadata {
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

export interface ShopifyShippingAddress {
  firstName: string;
  lastName: string;
  address1: string;
  countryCode: string;
  phone: string;
  city: string;
  zip: string;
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

export interface ExportResult {
  buffer: Buffer;
  fileName: string;
  mimeType: string;
  type: FILE_EXPORT_TYPE;
}

export interface ExportPaginationOrdersDTO
  extends FileExportDTO,
    PaginationDTO {}
