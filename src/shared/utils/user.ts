import { UserDocument } from '@modules/user/user.model';

import { PublicUser } from '@shared/types';

export const extractPublicUserInfo = (user: UserDocument): PublicUser => {
  if (!user) return null;
  const userObj = typeof user.toObject === 'function' ? user.toObject() : user;
  const { password, status, ...rest } = userObj;
  return rest;
};
