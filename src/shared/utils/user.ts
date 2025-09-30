import { SystemUserDocument } from '@modules/system-user/system-user.model';
import { UserDocument } from '@modules/user/user.model';

import { SystemUserAuthProfile, UserAuthProfile } from '@shared/types';

export const extractPublicUserInfo = (user: UserDocument): UserAuthProfile => {
  if (!user) return null;

  const {
    id,
    username,
    email,
    firstName,
    lastName,
    birthdate,
    country,
    status,
    password,
    location,
    phone,
    city,
    note,
    label,
  } = user;

  return {
    id,
    username,
    email,
    firstName,
    lastName,
    birthdate,
    country,
    status,
    location,
    phone,
    city,
    hasPassword: !!password,
    note,
    label,
  };
};

export const extractSystemUserInfo = (
  user: SystemUserDocument,
): SystemUserAuthProfile => {
  if (!user) return null;

  const { id, username, status, fullName } = user;

  return {
    id,
    username,
    status,
    fullName,
  };
};
