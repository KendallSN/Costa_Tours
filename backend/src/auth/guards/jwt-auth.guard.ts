import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import type { AuthenticatedUser, JwtPayload } from '../types/authenticated-user';

/**
 * Registered globally in AppModule, so every route requires a valid access token
 * unless it is explicitly marked `@Public()`. Forgetting a guard fails closed.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request & { user?: AuthenticatedUser }>();

    if (isPublic) {
      // Public routes still benefit from knowing who is logged in (a booking
      // created from a session is attached to that user's "Mi cuenta").
      await this.attachUserIfPresent(request);
      return true;
    }

    const header = request.headers.authorization;

    if (!header?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Se requiere iniciar sesión');
    }

    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(header.slice(7));
      if (payload.type !== 'access') {
        throw new Error('wrong token type');
      }
      request.user = { id: payload.sub, email: payload.email, role: payload.role };
      return true;
    } catch {
      throw new UnauthorizedException('Sesión expirada o token inválido');
    }
  }

  private async attachUserIfPresent(
    request: Request & { user?: AuthenticatedUser },
  ): Promise<void> {
    const header = request.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      return;
    }
    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(header.slice(7));
      if (payload.type === 'access') {
        request.user = { id: payload.sub, email: payload.email, role: payload.role };
      }
    } catch {
      // An invalid token on a public route degrades to "anonymous", never to a 401.
    }
  }
}
