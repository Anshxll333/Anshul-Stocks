import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { GlobalExceptionFilter } from './middleware/http-exception.filter';
import { AppLogger } from './utils/logger';

async function bootstrap() {
  const logger = new AppLogger();
  logger.setContext('Bootstrap');

  const app = await NestFactory.create(AppModule);

  const configService = app.get(ConfigService);

  // CORS must use an explicit allow-list: `origin: '*'` together with
  // `credentials: true` is rejected by browsers, so the frontend's
  // credentialed requests would fail. The list comes from CORS_ORIGINS
  // (app config, default http://localhost:5173).
  const corsOrigins = configService.get<string[]>('app.corsOrigins') || [
    'http://localhost:5173',
  ];
  app.enableCors({
    origin: corsOrigins,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  // Set global API route prefix (excluding root index and /health).
  // 'api/health' is excluded too: AppController maps both 'health' and
  // 'api/health', and without this the second one became /api/api/health
  // while /api/health 404'd.
  app.setGlobalPrefix('api', { exclude: ['health', '', 'api/health'] });

  // Global exception filter for consistent JSON error formatting
  app.useGlobalFilters(new GlobalExceptionFilter());

  const port = configService.get<number>('PORT') || 3000;

  await app.listen(port);
  logger.log(`Anshul Stocks Backend started successfully on port ${port}`);
}
bootstrap();
