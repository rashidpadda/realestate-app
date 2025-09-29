import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { CustomCacheController } from 'cache/custom.cache.controller';
import { User2faService } from './user-twofa.service';
import { CustomCacheService } from 'cache/custom.cache.service';
import { ConfigModule } from '@nestjs/config';
import databaseConfig from './database/database.config';
import { SequelizeModule } from '@nestjs/sequelize';
import { User } from './entities/user.model';
import { JwtModule } from '@nestjs/jwt';
import { CustomCacheModule } from 'cache/custom.cache.module';

const env = process.env.NODE_ENV || 'dev';

console.log(databaseConfig[env]);


@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: 'apps/users/.env',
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
  controllers: [UsersController],
  providers: [UsersService, User2faService, CustomCacheService],
})
export class UsersModule { }
