import { randomUUID } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

export const REQUEST_ID_HEADER = 'x-request-id';

export interface RequestWithId extends Request {
  requestId: string;
}

/**
 * Attaches a correlation id to every request. The exception filter echoes it,
 * so a user can quote one id and we can find the matching log line.
 * An inbound `x-request-id` (from a proxy) is reused to keep the trace unbroken.
 */
export function requestIdMiddleware(req: Request, res: Response, next: NextFunction): void {
  const inbound = req.header(REQUEST_ID_HEADER);
  const requestId = inbound && inbound.length <= 128 ? inbound : randomUUID();

  (req as RequestWithId).requestId = requestId;
  res.setHeader(REQUEST_ID_HEADER, requestId);
  next();
}

export function getRequestId(req: unknown): string {
  const candidate = req as Partial<RequestWithId> | undefined;
  return candidate?.requestId ?? 'unknown';
}
