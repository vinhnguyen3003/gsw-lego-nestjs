import { UserDocument } from '@modules/user/user.model';

import { PublicUser } from '@shared/types';

export const extractPublicUserInfo = (user: UserDocument): PublicUser => {
  if (!user) return null;
  const { id, username, email, firstName, lastName, birthdate } = user;

  return { id, username, email, firstName, lastName, birthdate };
};
