import '../config/load-env';
import { type DynamicModule, Global, Logger, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { env } from '../config/load-env';
import { DatabaseStatusService } from './database-status.service';

/**
 * Connects to MongoDB only when a URI exists.
 *
 * The project must be runnable by someone who just cloned it: without
 * `MONGODB_URI` the API boots, `/api/v1/health` explains what is missing, and
 * every persistence route fails with a clear message instead of the process dying.
 */
@Global()
@Module({})
export class DatabaseModule {
  private static readonly logger = new Logger(DatabaseModule.name);

  static forRoot(): DynamicModule {
    const uri = env.MONGODB_URI;

    if (!uri) {
      DatabaseModule.logger.error(
        'MONGODB_URI is not set — starting in DEGRADED mode (no persistence). ' +
          'See docs/CONFIGURACION_EXTERNA.md#mongodb-atlas.',
      );
      return {
        module: DatabaseModule,
        providers: [DatabaseStatusService],
        exports: [DatabaseStatusService],
        global: true,
      };
    }

    return {
      module: DatabaseModule,
      imports: [
        MongooseModule.forRoot(uri, {
          // The demo reset recreates indexes, so Mongoose should not fight it in prod.
          autoIndex: env.NODE_ENV !== 'production',
          serverSelectionTimeoutMS: 8_000,
          lazyConnection: true,
          retryAttempts: 1,
          retryDelay: 1_000,
        }),
      ],
      providers: [DatabaseStatusService],
      exports: [DatabaseStatusService, MongooseModule],
      global: true,
    };
  }
}
