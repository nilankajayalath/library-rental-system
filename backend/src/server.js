const app = require('./app');
const env = require('./config/env');
const { connectDB } = require('./config/db');
const { seedBooks } = require('./seed/seedBooks');

async function startServer() {
  try {
    await connectDB();
    console.log('Connected to MongoDB and initialized GridFSBucket (covers).');

    if (env.autoSeed) {
      const seedResult = await seedBooks({ reset: false });
      if (seedResult.seeded) {
        console.log(`Auto-seeded ${seedResult.count} demo books with GridFS cover images.`);
      } else {
        console.log(`Catalog already contains ${seedResult.count} books.`);
      }
    }

    app.listen(env.port, () => {
      console.log(`Backend server running on http://localhost:${env.port}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

startServer();
