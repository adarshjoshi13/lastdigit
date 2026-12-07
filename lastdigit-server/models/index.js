const sequelize = require('../config/database');
const { SingaporeLottery, DearLottery, SESSIONS } = require('./Lottery');

// Export all models and the sequelize instance
module.exports = {
  sequelize,
  SingaporeLottery,
  DearLottery,
  SESSIONS,
};

