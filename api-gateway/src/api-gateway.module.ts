import { Module } from '@nestjs/common';
import { ApiGatewayController } from './api-gateway.controller';
import { ApiGatewayService } from './api-gateway.service';
import { GrpcClientModule } from './grpc-clients/grpc-client.module';
import { CompanyController } from './company/company.controller';
import { UsersController } from './users/users.controller';
import { EnvConfigModule } from 'libs/config/src/env-config.module';
import { AuthModule } from './users/auth.module';

@Module({
  imports: [EnvConfigModule, GrpcClientModule, AuthModule],
  controllers: [ApiGatewayController, UsersController, CompanyController],
  providers: [ApiGatewayService],
})
export class ApiGatewayModule {}
