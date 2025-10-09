import { NestFactory } from '@nestjs/core';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { join } from 'path';
import { UsersModule } from './users.module.js';
import { EnvConfigService } from 'libs/config/src/index.js';
import * as dotenv from 'dotenv';
dotenv.config({ path: 'apps/users/.env' });

async function bootstrap() {
  const envConfig = new EnvConfigService();

  const grpcPort = envConfig.get('GRPC_USERS_PORT');
  const grpcHost = envConfig.get('GRPC_USERS_HOST');

  console.log(grpcHost, grpcPort, 'testin******');

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(UsersModule, {
    transport: Transport.GRPC,
    options: {
      package: 'users',
      protoPath: join(process.cwd(), 'proto/users.proto'),
      url: `${grpcHost}:${grpcPort}`,
    },
  });

  await app.listen();
  console.log(`Users microservice running on gRPC port ${grpcPort}`);
}
bootstrap();
