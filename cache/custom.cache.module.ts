// src/cache/cache.module.ts
import { Module } from '@nestjs/common';
import { CustomCacheService } from './custom.cache.service';
import { CustomCacheController } from './custom.cache.controller';
import { EnvConfigModule } from 'libs/config/src';

@Module({
  imports: [
    EnvConfigModule
  ],
  providers: [CustomCacheService],
  exports: [CustomCacheService],
  controllers: [CustomCacheController],
})
export class CustomCacheModule { }
