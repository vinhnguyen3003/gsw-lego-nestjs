import { UserDocument } from '@modules/user/user.model';

import { UserAuthProfile } from '@shared/types';

export const extractPublicUserInfo = (user: UserDocument): UserAuthProfile => {
  if (!user) return null;
  const userObj = typeof user.toObject === 'function' ? user.toObject() : user;
  const { password, status, ...rest } = userObj;

  return {
    id: rest._id.toString(),
    ...rest,
  };
};
