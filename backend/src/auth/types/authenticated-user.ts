import type { UserRole } from '../../common/enums';

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: UserRole;
}

export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
  /** Access and refresh tokens are signed with different secrets and this flag. */
  type: 'access' | 'refresh';
}
