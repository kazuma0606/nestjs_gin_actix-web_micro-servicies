import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(3000);
  console.log('NestJS Server is running on http://localhost:3000');
  console.log('GraphQL endpoint: http://localhost:3000/graphql');
}
bootstrap();
