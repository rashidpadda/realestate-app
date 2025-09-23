import { Module } from '@nestjs/common';

import { SequelizeModule } from '@nestjs/sequelize';
import { ConfigModule } from '@nestjs/config';
import { User } from 'libs/entities/user.model';
import { AuthController } from './auth.controller';
import databaseConfig from './database/database.config';
import { AuthService } from './auth.service';

const env = process.env.NODE_ENV || 'dev';

console.log(databaseConfig[env]);

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: 'apps/auth/.env',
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
      models: [User],
    }),
    SequelizeModule.forFeature([User]),

  ],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule { }
