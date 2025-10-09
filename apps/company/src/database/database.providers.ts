import { Sequelize } from 'sequelize-typescript';
import databaseConfig from './database.config';
import { SEQUELIZE } from 'libs/utils/constants';
import { Company } from '../entities/companies.model';
import { EnvConfigService } from 'libs/config/src';

const envConfig = new EnvConfigService();

export const databaseProviders = [
  {
    provide: SEQUELIZE,
    useFactory: async () => {
      const env = envConfig.get('NODE_ENV') || 'dev';
      const config = databaseConfig[env];

      const sequelize = new Sequelize({
        dialect: config.dialect as any,
        host: config.host,
        port: config.port,
        username: config.username,
        password: config.password,
        database: config.database,
        logging: config.logging,
        define: {
          underscored: true,
          timestamps: true,
          paranoid: true,
        },
      });

      sequelize.addModels([Company]); // Register models
      await sequelize.sync({ alter: true }); // Use `force: true` for dev resets

      return sequelize;
    },
  },
];
