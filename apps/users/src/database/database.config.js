require('ts-node/register'); 

const databaseConfig = require('./database.config.ts').default;
// console.log('Database configuration loaded:', databaseConfig);

module.exports = databaseConfig;
