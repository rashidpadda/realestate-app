import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ApiGatewayController } from './api-gateway.controller';
import { ApiGatewayService } from './api-gateway.service';
import { GrpcClientModule } from './grpc-clients/grpc-client.module';
import { CompanyController } from './company/company.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    GrpcClientModule,
  ],
  controllers: [ApiGatewayController, CompanyController],
  providers: [ApiGatewayService],
})
export class ApiGatewayModule { }
