import './load-env';
import './otel';
import './instrument';
import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import connectPgSimple from 'connect-pg-simple';
import session from 'express-session';
import { Pool } from 'pg';
import { AppModule } from './app.module';

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is required`);
  }
  return value;
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const port = Number(process.env.API_PORT ?? 5000);
  const webOrigin = process.env.WEB_ORIGIN ?? 'http://localhost:4200';
  const databaseUrl = requireEnv('DATABASE_URL');
  const sessionSecret = requireEnv('SESSION_SECRET');
  const env = process.env.KID_SHORTS_ENV ?? 'development';

  app.setGlobalPrefix('api/v1');
  app.enableCors({
    origin: webOrigin,
    credentials: true,
  });
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const PgSession = connectPgSimple(session);
  const pool = new Pool({ connectionString: databaseUrl });
  app.use(
    session({
      store: new PgSession({
        pool,
        tableName: 'sessions',
        createTableIfMissing: false,
      }),
      name: 'kid_shorts.sid',
      secret: sessionSecret,
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: env === 'production',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      },
    }),
  );

  await app.listen(port);
}

void bootstrap();
