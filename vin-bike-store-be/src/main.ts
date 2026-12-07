import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { getUploadsDirectory } from './storage/local-upload';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false,
      transform: true,
    }),
  );

  const corsOrigins = (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  app.enableCors({
    origin: corsOrigins.length ? corsOrigins : process.env.NODE_ENV !== 'production',
    credentials: true,
  });

  // Serve static uploads
  app.useStaticAssets(getUploadsDirectory(), {
    prefix: '/uploads',
  });

  // Thêm tiền tố /api cho toàn bộ các route
  app.setGlobalPrefix('api');

  const config = new DocumentBuilder()
    .setTitle('V-Bike Market API')
    .setDescription('The V-Bike Market API documentation')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  if (process.env.NODE_ENV !== 'production' || process.env.ENABLE_SWAGGER === 'true') {
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('docs', app, document);
  }

  const port = process.env.PORT || 3001;
  await app.listen(port);
  console.log(`🚀 V-Bike Market API running on http://localhost:${port}/api`);
  console.log(`📄 Swagger API Documentation running on http://localhost:${port}/docs`);
}
bootstrap().catch((error: unknown) => {
  console.error('Failed to start API:', error);
  process.exit(1);
});
