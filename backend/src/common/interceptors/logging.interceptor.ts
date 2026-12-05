import {
  type CallHandler,
  type ExecutionContext,
  Injectable,
  Logger,
  type NestInterceptor,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import type { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { getRequestId } from '../middleware/request-id.middleware';

/**
 * One line per request with method, path, status and latency. Enough to debug
 * a slow endpoint or a spike of 5xx without adding an observability dependency.
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const startedAt = Date.now();
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();
    const label = `${request.method} ${request.originalUrl ?? request.url}`;

    return next.handle().pipe(
      tap({
        next: () => {
          const elapsed = Date.now() - startedAt;
          this.logger.log(
            `${label} ${response.statusCode} ${elapsed}ms [${getRequestId(request)}]`,
          );
        },
        error: () => {
          const elapsed = Date.now() - startedAt;
          this.logger.warn(`${label} failed after ${elapsed}ms [${getRequestId(request)}]`);
        },
      }),
    );
  }
}
