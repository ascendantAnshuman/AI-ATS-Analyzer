const mongoose = require('mongoose');

const requireDatabase = (_req, res, next) => {
  if (mongoose.connection.readyState === 1) {
    return next();
  }

  return res.status(503).json({
    message: 'Database connection is unavailable right now. Please start MongoDB or fix the Atlas connection and try again.'
  });
};

module.exports = { requireDatabase };