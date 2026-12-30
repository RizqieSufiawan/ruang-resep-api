import 'dotenv/config';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import helmetModule from 'helmet';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // Some Node loaders wrap the ESM default export in a module namespace.
  const helmet = typeof helmetModule === 'function' ? helmetModule : Reflect.get(helmetModule, 'default');
  if (typeof helmet !== 'function') throw new TypeError('Invalid Helmet export');
  app.use(helmet());

  const corsOrigin = process.env.CORS_ORIGIN?.split(',').map((o) => o.trim());
  app.enableCors({ origin: corsOrigin ?? 'http://localhost:5173' });

  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));

  const port = process.env.PORT ?? 3001;
  await app.listen(port);
}
await bootstrap();
