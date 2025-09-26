import { NestFactory } from '@nestjs/core';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { join } from 'path';
import { CompanyModule } from './company.module';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    CompanyModule,
    {
      transport: Transport.GRPC,
      options: {
        package: 'company',
        protoPath: join(process.cwd(), 'proto/company.proto'),
        url: `0.0.0.0:${process.env.GRPC_COMPANY_PORT || 50052}`,
      },
    });

  await app.listen();
  console.log(`Company microservice running on gRPC port ${process.env.GRPC_COMPANY_PORT || 50052}`);
}
bootstrap();


