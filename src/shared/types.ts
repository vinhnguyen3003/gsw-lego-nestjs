import { Request } from 'express';

import { ITEM_TYPES } from './constants';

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
