import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { requestIdMiddleware } from './common/middleware/request-id.middleware';
import { env } from './config/load-env';
import { DatabaseStatusService } from './database/database-status.service';

const API_PREFIX = 'api/v1';
const DOCS_PATH = 'api/docs';

async function bootstrap(): Promise<void> {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Render (and most free hostings) terminate TLS in front of the container.
  app.set('trust proxy', 1);

  app.use(
    helmet({
      // The API only serves JSON plus Swagger UI, which needs inline assets.
      // The SPA sets its own CSP at the CDN layer.
      contentSecurityPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );
  app.use(requestIdMiddleware);

  app.enableCors({
    origin: env.CORS_ORIGIN.split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  });

  app.setGlobalPrefix(API_PREFIX);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalInterceptors(new LoggingInterceptor());
  app.enableShutdownHooks();

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Pura Vida Tours API (DEMO)')
    .setDescription(
      'API REST del sistema de demostración de Pura Vida Tours. ' +
        'Las reservas, los pagos y los correos son simulados: no se realiza ningún cargo real. ' +
        'Autenticación con JWT Bearer (obtenido en /auth/login).',
    )
    .setVersion(env.APP_VERSION)
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT', description: 'Token de acceso' },
      'access-token',
    )
    .addTag('Health', 'Estado del servicio y de las integraciones externas')
    .build();

  SwaggerModule.setup(DOCS_PATH, app, SwaggerModule.createDocument(app, swaggerConfig), {
    swaggerOptions: { persistAuthorization: true },
  });

  app.get(DatabaseStatusService).logStartupState();

  await app.listen(env.PORT, '0.0.0.0');

  logger.log(`API listening on http://localhost:${env.PORT}/${API_PREFIX}`);
  logger.log(`Swagger UI at http://localhost:${env.PORT}/${DOCS_PATH}`);
  logger.log(`Environment: ${env.NODE_ENV} | demo mode: ${env.DEMO_MODE}`);
}

bootstrap().catch((error: unknown) => {
  new Logger('Bootstrap').error('Application failed to start', error as Error);
  process.exit(1);
});
