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

import { User } from '@modules/user/user.model';
import { UserService } from '@modules/user/user.service';

import { ENTITY_STATUS, INJECTION_TOKEN } from '@shared/constants';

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
      const user: User = await this.userService.getById(payload.id, {
        forceReload: true,
      });

      if (!user || user.status !== ENTITY_STATUS.ACTIVE) {
        throw new UnauthorizedException();
      }

      request.user = payload;
      request.activeUser = user;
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
