// Description: This file contains the database configuration for the application.
import * as dotenv from 'dotenv';
dotenv.config();

interface DbConfig {
  username: string | null;
  password: string | null;
  database: string;
  host: string;
  dialect: string;
  logging: boolean;
  port: number;
}

interface Config {
  dev: DbConfig;
  test: DbConfig;
  prod: DbConfig;
}

const databaseConfig: Config = {
  dev: {
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'Pass_1122',
    database: process.env.DB_NAME || 'dev_realestate_users_db',
    host: process.env.DB_HOST || 'localhost',
    dialect: process.env.DB_DIALECT || 'postgres',
    logging: process.env.DB_LOGGING === 'true' || false,
    port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 5432,
  },
  test: {
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'test_realestate_users_db',
    host: process.env.DB_HOST || 'localhost',
    dialect: process.env.DB_DIALECT || 'postgres',
    logging: process.env.DB_LOGGING === 'true' || false,
    port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 5432,
  },
  prod: {
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
    database: process.env.DB_NAME || 'prod_realestate_users_db',
    host: process.env.DB_HOST || 'localhost',
    dialect: process.env.DB_DIALECT || 'postgres',
    logging: process.env.DB_LOGGING === 'true' || false,
    port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 5432,
  },
};

export default databaseConfig;
