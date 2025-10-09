import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { User2faService } from './user-twofa.service';
import { CustomCacheService } from 'cache/custom.cache.service';
import { SequelizeModule } from '@nestjs/sequelize';
import { User } from './entities/user.model';
import { JwtModule } from '@nestjs/jwt';
import { CustomCacheModule } from 'cache/custom.cache.module';
import { EnvConfigService } from 'libs/config/src';
import * as dotenv from 'dotenv';
import databaseConfig from './database/database.config';
import { MicroserviceException } from 'libs/exception/microservice-exception';
dotenv.config({ path: 'apps/users/.env' });
const envConfig = new EnvConfigService();
const env = envConfig.get('NODE_ENV') || 'dev';

if (!env) {
  MicroserviceException.NotFound('Environment not slected');
}
const config = databaseConfig[env];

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
      models: [User],
    }),
    SequelizeModule.forFeature([User]),
    JwtModule.register({
      secret: envConfig.get('JWT_SECRET') || 'myscretkeyforjwt',
      signOptions: { expiresIn: envConfig.get('JWT_EXPIRES_IN') || '10h' },
    }),
    CustomCacheModule,
  ],
  controllers: [UsersController],
  providers: [UsersService, User2faService, CustomCacheService],
})
export class UsersModule {}
