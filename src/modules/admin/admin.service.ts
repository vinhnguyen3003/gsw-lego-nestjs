import { Injectable } from '@nestjs/common';

import { UserService } from '@modules/user/user.service';

@Injectable()
export class AdminService {
  constructor(protected userService: UserService) {}
}
