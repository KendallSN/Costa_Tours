import { Injectable, Logger, Optional } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { env } from '../config/load-env';

export type DatabaseState = 'connected' | 'connecting' | 'disconnected' | 'not_configured';

export interface DatabaseCheck {
  state: DatabaseState;
  detail: string;
}

/**
 * Reports the connection state in a shape the health endpoints and the admin
 * panel can render. It never throws: a missing or unreachable database is a
 * reportable state here, not a crash.
 *
 * `MONGODB_URI` is the single source of truth; the connection itself is only
 * injected when `DatabaseModule` decided to create it.
 */
@Injectable()
export class DatabaseStatusService {
  private readonly logger = new Logger(DatabaseStatusService.name);

  constructor(@Optional() @InjectConnection() private readonly connection?: Connection) {}

  check(): DatabaseCheck {
    if (!env.MONGODB_URI) {
      return {
        state: 'not_configured',
        detail:
          'MONGODB_URI is not set. The API is running in degraded mode: nothing is persisted. ' +
          'Add it to backend/.env (see docs/CONFIGURACION_EXTERNA.md, section MongoDB Atlas).',
      };
    }

    const readyState = this.connection?.readyState ?? 0;
    const state: DatabaseState =
      readyState === 1 ? 'connected' : readyState === 2 ? 'connecting' : 'disconnected';

    if (state === 'connected') {
      return {
        state,
        detail: `Connected to database "${this.connection?.name ?? 'unknown'}".`,
      };
    }

    return {
      state,
      detail:
        `Mongoose readyState=${readyState}. Verify the connection string, the database user ` +
        'password and the Atlas IP allowlist (0.0.0.0/0 is required on free hostings).',
    };
  }

  isReady(): boolean {
    return this.check().state === 'connected';
  }

  /** Called once at boot so a misconfigured deployment is loud instead of silent. */
  logStartupState(): void {
    const { state, detail } = this.check();
    if (state === 'connected') {
      this.logger.log(detail);
    } else {
      this.logger.error(detail);
    }
  }
}
