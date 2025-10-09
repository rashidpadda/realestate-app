import { Injectable } from '@nestjs/common';
import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class EnvConfigService {
  private readonly envConfig: Record<string, string>;

  constructor() {
    const file = path.resolve(process.cwd(), '.env');
    if (!fs.existsSync(file)) {
      this.envConfig = {};
      return;
    }
    this.envConfig = dotenv.parse(fs.readFileSync(file));
  }

  get(key: string, fallback?: string) {
    return this.envConfig[key] ?? process.env[key] ?? fallback;
  }

  getNumber(key: string, fallback?: number) {
    const v = this.get(key);
    return v !== undefined ? Number(v) : fallback;
  }

  getBoolean(key: string, fallback?: boolean) {
    const v = this.get(key);
    return v ? v === 'true' : fallback;
  }
}
