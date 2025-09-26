import { Injectable, OnModuleInit } from '@nestjs/common';
import Redis from 'ioredis';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class CustomCacheService implements OnModuleInit {
  private client: Redis;

  constructor(private configService: ConfigService) { }

  onModuleInit() {
    const host = this.configService.get<string>('REDIS_HOST');
    const port = this.configService.get<string>('REDIS_PORT');
    const password = this.configService.get<string>('REDIS_PASSWORD');

    console.log('CustomCacheService Redis Config:', {
      host,
      port,
      hasPassword: !!password
    });

    this.client = new Redis({
      host: host || 'localhost',
      port: port ? parseInt(port) : 6379,
      password: password || '',
      retryStrategy: (times) => {
        console.log(`Redis reconnection attempt ${times}`);
        const delay = Math.min(times * 50, 2000);
        return delay;
      }
    });

    this.client.on('error', (err) => {
      console.error('Redis Client Error:', err);
    });

    this.client.on('connect', () => {
      console.log('Redis Client Connected Successfully');
    });
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    if (ttlSeconds) {
      await this.client.set(key, value, 'EX', ttlSeconds);
    } else {
      await this.client.set(key, value);
    }
  }

  async get(key: string): Promise<string | null> {
    return this.client.get(key);
  }

  async del(key: string): Promise<void> {
    await this.client.del(key);
  }

  async has(key: string): Promise<boolean> {
    const result = await this.client.exists(key);
    return result === 1;
  }
}
