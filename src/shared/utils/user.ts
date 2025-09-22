import { UserDocument } from '@modules/user/user.model';

import { UserAuthProfile } from '@shared/types';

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
    hasPassword: password != null,
    location,
    phone,
    city,
    note,
    label,
  };
};
