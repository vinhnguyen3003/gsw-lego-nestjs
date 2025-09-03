import { UserDocument } from '@modules/user/user.model';

import { UserAuthProfile } from '@shared/types';

export const extractPublicUserInfo = (user: UserDocument): UserAuthProfile => {
  if (!user) return null;

  const { id, username, email, firstName, lastName, birthdate, password } =
    user;

  return {
    id,
    username,
    email,
    firstName,
    lastName,
    birthdate,
    hasPassword: password != null,
  };
};
