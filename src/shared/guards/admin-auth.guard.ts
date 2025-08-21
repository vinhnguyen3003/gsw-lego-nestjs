import { Request } from 'express';

import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

import { SystemUserDocument } from '@modules/system-user/system-user.model';
import { SystemUserService } from '@modules/system-user/system-user.service';

import { ENTITY_STATUS } from '@shared/constants';

@Injectable()
export class AdminAuthGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    protected systemUserService: SystemUserService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);

    if (!token) {
      throw new UnauthorizedException();
    }

    try {
      const payload = await this.jwtService.verifyAsync(token);
      const { id } = payload;

      const systemUser: SystemUserDocument =
        await this.systemUserService.getById(id);

      if (!systemUser || systemUser.status !== ENTITY_STATUS.ACTIVE) {
        throw new UnauthorizedException();
      }

      request.systemUser = { id };
      request.activeSystemUser = systemUser;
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
