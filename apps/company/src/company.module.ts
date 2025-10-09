import { Module } from '@nestjs/common';
import { CompanyController } from './company.controller';
import { CompanyService } from './company.service';
import { SequelizeModule } from '@nestjs/sequelize';
import databaseConfig from './database/database.config';
import { Company } from './entities/companies.model';
import * as dotenv from 'dotenv';
import { EnvConfigService } from 'libs/config/src';
import { MicroserviceException } from 'libs/exception/microservice-exception';
dotenv.config({ path: 'apps/company/.env' });
const envConfig = new EnvConfigService();
const env = envConfig.get('NODE_ENV') || 'dev';
const config = databaseConfig[env];

if (!env) {
  MicroserviceException.NotFound('Environment not slected');
}

@Module({
  imports: [
    SequelizeModule.forRoot({
      dialect: (config.dialect as any) || 'postgres',
      host: config.host,
      port: config.port,
      username: config.username,
      password: config.password,
      database: config.database,
      logging: config.logging,
      autoLoadModels: true,
      synchronize: true,
      models: [Company],
    }),
    SequelizeModule.forFeature([Company]),
  ],
  controllers: [CompanyController],
  providers: [CompanyService],
})
export class CompanyModule {}
