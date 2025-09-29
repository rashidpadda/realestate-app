import { NestFactory } from '@nestjs/core';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { join } from 'path';
import { UsersModule } from './users.module';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(UsersModule, {
    transport: Transport.GRPC,
    options: {
      package: 'users',
      protoPath: join(process.cwd(), 'proto/users.proto'),
      url: `0.0.0.0:${process.env.GRPC_USERS_PORT || 50051}`,
    },
  });

  await app.listen();
  console.log(`Users microservice running on gRPC port ${process.env.GRPC_USERS_PORT || 50051}`);
}
bootstrap();
