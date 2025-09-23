import { NestFactory } from '@nestjs/core';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { join } from 'path';
import { AuthModule } from './auth.module';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AuthModule,
    {
      transport: Transport.GRPC,
      options: {
        package: 'auth',
        protoPath: join(process.cwd(), 'apps/auth/proto/auth.proto'),
        url: `0.0.0.0:${process.env.GRPC_PORT || 50051}`,
      },
    });

  await app.listen();
  console.log(`Users microservice running on gRPC port ${process.env.GRPC_PORT || 50051}`);
}
bootstrap();


