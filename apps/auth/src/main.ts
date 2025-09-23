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
        protoPath: join(__dirname, '../proto/auth.proto'),
        url: `0.0.0.0:${process.env.GRPC_PORT || 50051}`,
      },
    });

  await app.listen();
  console.log(`Users microservice running on gRPC port ${process.env.GRPC_PORT || 50051}`);
}
bootstrap();
// Note: If you want to run this file directly with `ts-node`, you may need to register ts-node here.
// require('ts-node/register'); // Uncomment if running with ts-node and need runtime TypeScript support

