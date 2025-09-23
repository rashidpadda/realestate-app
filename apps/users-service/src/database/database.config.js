require('ts-node/register'); // Registers TypeScript support at runtime

const databaseConfig = require('./database.config.ts').default;
// console.log('Database configuration loaded:', databaseConfig);

module.exports = databaseConfig;
