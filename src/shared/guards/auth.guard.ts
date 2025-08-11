import { Request } from 'express';
import { CacheService } from 'mvc-common-toolkit';

import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

import { UserDocument } from '@modules/user/user.model';
import { UserService } from '@modules/user/user.service';

import { ENTITY_STATUS, INJECTION_TOKEN } from '@shared/constants';
import { extractPublicUserInfo } from '@shared/utils/user';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    @Inject(INJECTION_TOKEN.REDIS_SERVICE)
    protected cacheService: CacheService,

    private jwtService: JwtService,
    private userService: UserService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    const token = this.extractTokenFromHeader(request);

    if (!token) {
      throw new UnauthorizedException();
    }

    try {
      const payload = await this.jwtService.verifyAsync(token);
      const user: UserDocument = await this.userService.getById(payload.id);

      if (!user || user.status !== ENTITY_STATUS.ACTIVE) {
        throw new UnauthorizedException();
      }

      request.activeUser = extractPublicUserInfo(user);
    } catch {
      throw new UnauthorizedException();
    }

    return true;
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
