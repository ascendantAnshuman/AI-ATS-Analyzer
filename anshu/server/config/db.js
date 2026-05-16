const mongoose = require('mongoose');

const connectDB = async () => {
  let uri = process.env.MONGO_URI;

  // Treat missing or placeholder URIs as "not set" so the app fails fast until
  // a persistent database is configured. Placeholder tokens often include
  // angle brackets like <db_password> so we detect them here.
  const hasPlaceholder = !uri || uri.includes('<') || uri.includes('>') || uri.includes('<db_password>');

  if (hasPlaceholder) {
    const localUri = 'mongodb://127.0.0.1:27017/aimockinterview';
    try {
      await mongoose.connect(localUri, {});
      console.log('Connected to local MongoDB at 127.0.0.1:27017');
      return;
    } catch (localError) {
      throw new Error('No persistent MongoDB is configured. Set MONGO_URI to a real Atlas URI or start MongoDB locally at mongodb://127.0.0.1:27017.');
    }
  }

  await mongoose.connect(uri, {});
  console.log('MongoDB connected');
};

module.exports = connectDB;
