import 'dotenv/config';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import helmetModule from 'helmet';
import { AppModule } from './app.module.js';

async function bootstrap() {
  console.info('[startup] Creating Nest application');
  const app = await NestFactory.create(AppModule, { abortOnError: false });
  // Some Node loaders wrap the ESM default export in a module namespace.
  const helmet = typeof helmetModule === 'function' ? helmetModule : Reflect.get(helmetModule, 'default');
  if (typeof helmet !== 'function') throw new TypeError('Invalid Helmet export');
  app.use(helmet());

  const corsOrigin = process.env.CORS_ORIGIN?.split(',').map((o) => o.trim());
  app.enableCors({ origin: corsOrigin ?? 'http://localhost:5173' });

  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));

  const port = process.env.PORT ?? 3001;
  console.info('[startup] Initializing HTTP server');
  await app.listen(port);
  console.info('[startup] HTTP server ready');
}

// Let the runtime finish loading this module while Nest initializes.
bootstrap().catch((error: unknown) => {
  const name = error instanceof Error ? error.name : 'UnknownError';
  console.error('[startup] Nest initialization failed', name);
  throw new Error('Nest initialization failed: ' + name);
});
