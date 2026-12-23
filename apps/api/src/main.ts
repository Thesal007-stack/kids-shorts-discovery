import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const port = Number(process.env.API_PORT ?? 5000);
  app.setGlobalPrefix('api/v1');
  await app.listen(port);
}

void bootstrap();
