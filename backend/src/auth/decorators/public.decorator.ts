import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/**
 * Marks a route as reachable without a JWT. The auth guard is global, so a new
 * endpoint is protected by default; you have to opt out explicitly.
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
