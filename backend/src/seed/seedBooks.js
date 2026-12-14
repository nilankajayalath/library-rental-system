const { connectDB } = require('../config/db');
const { Book } = require('../models/Book');
const demoBooks = require('../data/demoBooks');
const { generateCoverSvgBuffer } = require('../utils/coverGenerator');
const { uploadBufferToGridFS } = require('../utils/gridfs');
const mongoose = require('mongoose');

async function seedBooks({ reset = true } = {}) {
  const { connection } = await connectDB();

  if (reset) {
    await Book.deleteMany({});
    const filesCollection = connection.db.collection('covers.files');
    const chunksCollection = connection.db.collection('covers.chunks');
    await filesCollection.deleteMany({});
    await chunksCollection.deleteMany({});
  } else {
    const existingCount = await Book.countDocuments();
    if (existingCount > 0) {
      return { seeded: false, count: existingCount };
    }
  }

  const insertedBooks = [];
  for (let i = 0; i < demoBooks.length; i += 1) {
    const item = demoBooks[i];
    const svgBuffer = generateCoverSvgBuffer({
      title: item.title,
      author: item.author,
      category: item.category,
    });

    const slug = item.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const coverImageId = await uploadBufferToGridFS({
      buffer: svgBuffer,
      filename: `${slug || 'book'}-cover.svg`,
      contentType: 'image/svg+xml',
      metadata: { seeded: true, index: i },
    });

    const book = await Book.create({
      ...item,
      coverImageId,
    });
    insertedBooks.push(book);
  }

  return { seeded: true, count: insertedBooks.length };
}

if (require.main === module) {
  seedBooks({ reset: true })
    .then((result) => {
      console.log(`Seed complete: inserted ${result.count} books with GridFS cover images.`);
      return mongoose.disconnect();
    })
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}

module.exports = { seedBooks };
