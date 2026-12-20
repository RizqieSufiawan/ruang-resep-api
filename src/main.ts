import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Origin frontend yang boleh memanggil API, dipisah koma.
  // Default: Vite dev (5173) dan Vite preview (4173).
  const origins = (
    process.env.CORS_ORIGIN ?? 'http://localhost:5173,http://localhost:4173'
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  app.enableCors({ origin: origins });

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
