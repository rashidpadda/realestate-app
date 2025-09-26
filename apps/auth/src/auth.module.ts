import { forwardRef, Module } from '@nestjs/common';

import { SequelizeModule } from '@nestjs/sequelize';
import { ConfigModule } from '@nestjs/config';
import { User } from 'libs/entities/user.model';
import { AuthController } from './auth.controller';
import databaseConfig from './database/database.config';
import { AuthService } from './auth.service';
import { User2faService } from './user-twofa.service';
import { JwtModule } from '@nestjs/jwt';
import { CustomCacheModule } from 'cache/custom.cache.module';
import { CustomCacheService } from 'cache/custom.cache.service';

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
    JwtModule,
    CustomCacheModule

  ],
  controllers: [AuthController],
  providers: [AuthService, User2faService, CustomCacheService],
})
export class AuthModule { }
