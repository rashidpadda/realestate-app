require('ts-node/register'); // NOT .register()
const databaseConfig = require('./database.config').default;

module.exports = databaseConfig;
