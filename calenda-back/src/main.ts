import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import * as express from 'express';
import { join } from 'path';
import { AppModule } from './app.module';

/**
 * Point d'entrée NestJS.
 * Configure le préfixe global `/api`, CORS, et la validation globale des DTOs.
 */
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');

  app.use('/uploads', express.static(join(process.cwd(), 'uploads')));

  // IP réelle du client derrière le reverse proxy (throttling, logs).
  app.getHttpAdapter().getInstance().set('trust proxy', 1);

  // En déploiement, restreindre via CORS_ORIGIN (origines séparées par des virgules).
  const corsOrigin = process.env.CORS_ORIGIN?.trim();
  app.enableCors({
    origin: corsOrigin ? corsOrigin.split(',').map((o) => o.trim()) : true,
    credentials: true,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  await app.listen(process.env.PORT ?? 3000);
}

/** Démarre l'application. */
bootstrap();
