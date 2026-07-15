import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // ফ্রন্টএন্ড URL ব্যবহার করুন
  const allowedOrigin = process.env.FRONTEND_URL || 'http://localhost:3000';
  
  app.enableCors({
    origin: allowedOrigin,  // এখানে ফ্রন্টএন্ডের URL বসবে
    credentials: true,
  });
  
  await app.listen(process.env.PORT ?? 3001);
}
bootstrap();