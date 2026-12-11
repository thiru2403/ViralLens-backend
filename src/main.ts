import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as express from 'express';
import { join } from 'path';
import { mkdirSync } from 'fs';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: process.env.FRONTEND_URL?.split(',') || 'http://localhost:3000', credentials: true });
  app.use(express.json({ limit: '2mb' }));
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  mkdirSync(join(process.cwd(), 'uploads'), { recursive: true });
  await app.listen(process.env.PORT || 4000);
  console.log(`ViralLens API running on ${await app.getUrl()}`);
}
bootstrap();
