import { EnvConfigService } from 'libs/config/src/index.js';

interface DbConfig {
  username: string;
  password: string;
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

// Create a singleton EnvConfigService instance
const envConfig = new EnvConfigService();

function getStringOrDefault(value: any, defaultValue: string): string {
  // Always return a string, never null or undefined
  if (typeof value === 'string') return value;
  if (value === null || value === undefined) return defaultValue;
  return String(value);
}

const databaseConfig: Config = {
  dev: {
    username: getStringOrDefault(envConfig.get('DB_USERNAME'), 'postgres'),
    password: getStringOrDefault(envConfig.get('DB_PASSWORD'), 'Pass_1122'),
    database: getStringOrDefault(envConfig.get('DB_NAME'), 'dev_users_module_db'),
    host: getStringOrDefault(envConfig.get('DB_HOST'), 'localhost'),
    dialect: getStringOrDefault(envConfig.get('DB_DIALECT'), 'postgres'),
    logging: envConfig.get('DB_LOGGING') === 'true' || false,
    port: envConfig.get('DB_PORT') ? parseInt(envConfig.get('DB_PORT')) : 5432,
  },
  test: {
    username: getStringOrDefault(envConfig.get('DB_USERNAME'), 'postgres'),
    password: getStringOrDefault(envConfig.get('DB_PASSWORD'), ''), // empty string is valid
    database: getStringOrDefault(envConfig.get('DB_NAME'), 'test_users_module_db'),
    host: getStringOrDefault(envConfig.get('DB_HOST'), 'localhost'),
    dialect: getStringOrDefault(envConfig.get('DB_DIALECT'), 'postgres'),
    logging: envConfig.get('DB_LOGGING') === 'true' || false,
    port: envConfig.get('DB_PORT') ? parseInt(envConfig.get('DB_PORT')) : 5432,
  },
  prod: {
    username: getStringOrDefault(envConfig.get('DB_USERNAME'), 'postgres'),
    password: getStringOrDefault(envConfig.get('DB_PASSWORD'), 'password'),
    database: getStringOrDefault(envConfig.get('DB_NAME'), 'prod_users_module_db'),
    host: getStringOrDefault(envConfig.get('DB_HOST'), 'localhost'),
    dialect: getStringOrDefault(envConfig.get('DB_DIALECT'), 'postgres'),
    logging: envConfig.get('DB_LOGGING') === 'true' || false,
    port: envConfig.get('DB_PORT') ? parseInt(envConfig.get('DB_PORT')) : 5432,
  },
};

export default databaseConfig;
