const mongoose = require('mongoose');
const env = require('./env');

let gridFSBucket = null;

async function connectDB(uri = env.mongoUri) {
  if (mongoose.connection.readyState === 1 && gridFSBucket) {
    return { connection: mongoose.connection, bucket: gridFSBucket };
  }

  const conn = await mongoose.connect(uri);
  gridFSBucket = new mongoose.mongo.GridFSBucket(conn.connection.db, {
    bucketName: 'covers',
  });

  return { connection: conn.connection, bucket: gridFSBucket };
}

function getGridFSBucket() {
  if (!gridFSBucket && mongoose.connection.readyState === 1) {
    gridFSBucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
      bucketName: 'covers',
    });
  }
  if (!gridFSBucket) {
    throw new Error('GridFSBucket is not initialized. Call connectDB() first.');
  }
  return gridFSBucket;
}

module.exports = {
  connectDB,
  getGridFSBucket,
};
