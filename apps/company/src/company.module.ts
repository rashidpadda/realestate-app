import { Module } from '@nestjs/common';
import { CompanyController } from './company.controller';
import { CompanyService } from './company.service';
import { SequelizeModule } from '@nestjs/sequelize';
import { ConfigModule } from '@nestjs/config';
import databaseConfig from './database/database.config';
import { Company } from './entities/companies.model';

const env = process.env.NODE_ENV || 'dev';

console.log(databaseConfig[env]);


@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: 'apps/company/.env',
    }),
    SequelizeModule.forRoot({
      dialect: databaseConfig[env].dialect as any,
      host: databaseConfig[env].host,
      port: databaseConfig[env].port,
      username: databaseConfig[env].username,
      password: databaseConfig[env].password,
      database: databaseConfig[env].database,
      logging: databaseConfig[env].logging,
      autoLoadModels: true,
      synchronize: true,
      models: [Company],
    }),
    SequelizeModule.forFeature([Company]),

  ],
  controllers: [CompanyController],
  providers: [CompanyService],
})
export class CompanyModule { }
