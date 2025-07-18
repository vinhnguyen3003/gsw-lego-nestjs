import { Request } from 'express';

import {
  DEFAULT_APPEARANCE_CATEGORIES,
  DEFAULT_APPEARANCE_TYPES,
  DEFAULT_EXTRA_CATEGORIES,
} from './constants';

export interface UserAuthProfile {
  id: string;
  email: string;
}

export interface PublicUser {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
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
  type: (typeof DEFAULT_APPEARANCE_TYPES)[keyof typeof DEFAULT_APPEARANCE_TYPES];
  categoryName: (typeof DEFAULT_APPEARANCE_CATEGORIES)[keyof typeof DEFAULT_APPEARANCE_CATEGORIES];
  image: { url: string }[];
  tag?: string[];
  metadata?: Record<string, any>;
}

export interface ExtraSeed {
  name: string;
  categoryName: (typeof DEFAULT_EXTRA_CATEGORIES)[keyof typeof DEFAULT_EXTRA_CATEGORIES];
  image: { url: string }[];
  tag?: string[];
  metadata?: Record<string, any>;
}

export interface CharacterMetadata {
  skin: any | null;
  head: any | null;
  legs: any | null;
  hat_and_hair: any | null;
  body: any | null;
  extra: any | null;
}

export interface GoogleUserPayload {
  iss: string;
  azp: string;
  aud: string;
  sub: string;
  hd: string;
  email: string;
  email_verified: boolean;
  nbf: number;
  name: string;
  picture: string;
  given_name: string;
  family_name: string;
  locale: string;
  iat: number;
  exp: number;
  jti: string;
}
