import { NestFactory } from '@nestjs/core';

import * as dotenv from 'dotenv';
import { ApiGatewayModule } from './api-gateway.module';
import { EnvConfigService } from 'libs/config/src';
dotenv.config({ path: 'api-gateway/.env' });

async function bootstrap() {
  const app = await NestFactory.create(ApiGatewayModule);

  const config = app.get(EnvConfigService);
  const port = config.get('PORT');
  await app.listen(port);
  console.log(`API Gateway running on port ${port}`);
}
bootstrap();
