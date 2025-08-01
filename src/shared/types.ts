import { Request } from 'express';

import {
  APPEARANCE_CATEGORIES,
  APPEARANCE_TYPES,
  EXTRA_ACCESSORY_CATEGORIES,
} from './constants';

export interface UserAuthProfile {
  id: string;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  birthdate: Date;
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

export interface AppearanceSeed {
  name: string;
  type: (typeof APPEARANCE_TYPES)[keyof typeof APPEARANCE_TYPES];
  categoryName: (typeof APPEARANCE_CATEGORIES)[keyof typeof APPEARANCE_CATEGORIES];
  image: { url: string }[];
  tag?: string[];
  metadata?: Record<string, any>;
}

export interface ExtraAccessorySeed {
  name: string;
  categoryName: (typeof EXTRA_ACCESSORY_CATEGORIES)[keyof typeof EXTRA_ACCESSORY_CATEGORIES];
  image: { url: string }[];
  tag?: string[];
  metadata?: Record<string, any>;
}

export interface ExtraAccessorySeed {
  name: string;
  categoryName: (typeof EXTRA_ACCESSORY_CATEGORIES)[keyof typeof EXTRA_ACCESSORY_CATEGORIES];
  image: { url: string }[];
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
