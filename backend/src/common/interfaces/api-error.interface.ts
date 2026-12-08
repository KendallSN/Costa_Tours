/**
 * Uniform error body returned by every endpoint. Keeping one shape means the
 * SPA has a single place to read errors from, and the API docs can describe it once.
 */
export interface ApiErrorBody {
  statusCode: number;
  error: string;
  message: string | string[];
  path: string;
  method: string;
  timestamp: string;
  requestId: string;
}
