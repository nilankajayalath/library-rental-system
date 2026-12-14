const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');

const demoBooks = require('../src/data/demoBooks');
const { Book, BOOK_CATEGORIES, BOOK_FORMATS } = require('../src/models/Book');
const User = require('../src/models/User');
const { generateCoverSvgBuffer } = require('../src/utils/coverGenerator');
const { protect } = require('../src/middleware/authMiddleware');
const env = require('../src/config/env');

test('demoBooks contains at least 20 valid books', () => {
  assert.ok(Array.isArray(demoBooks), 'demoBooks should be an array');
  assert.ok(demoBooks.length >= 20, `Expected at least 20 demo books, got ${demoBooks.length}`);

  for (const item of demoBooks) {
    assert.ok(item.title && item.title.length > 0, 'Book title is required');
    assert.ok(item.author && item.author.length > 0, 'Book author is required');
    assert.ok(item.description && item.description.length > 0, 'Book description is required');
    assert.ok(
      BOOK_CATEGORIES.includes(item.category),
      `Invalid category "${item.category}" for "${item.title}"`
    );
    assert.ok(Array.isArray(item.formats) && item.formats.length >= 1, 'Formats must be non-empty');
    for (const fmt of item.formats) {
      assert.ok(BOOK_FORMATS.includes(fmt), `Invalid format "${fmt}" for "${item.title}"`);
    }
    assert.ok(
      typeof item.availableCopies === 'number' && item.availableCopies >= 0,
      'availableCopies must be non-negative number'
    );
  }
});

test('coverGenerator outputs valid SVG markup', () => {
  const buf = generateCoverSvgBuffer({
    title: 'Clean & Practical <Code>',
    author: 'Robert Martin',
    category: 'Academic',
  });
  assert.ok(Buffer.isBuffer(buf));
  const svgText = buf.toString('utf-8');
  assert.ok(svgText.startsWith('<svg'));
  assert.ok(svgText.includes('ACADEMIC'));
  assert.ok(svgText.includes('Robert Martin'));
  assert.ok(svgText.includes('&amp;'));
});

test('Book virtual coverUrl uses local GridFS route', () => {
  const mongoose = require('mongoose');
  const fakeId = new mongoose.Types.ObjectId();
  const fakeFileId = new mongoose.Types.ObjectId();

  const book = new Book({
    _id: fakeId,
    title: 'Test Book',
    author: 'Test Author',
    description: 'Test description',
    coverImageId: fakeFileId,
    category: 'Fiction',
    formats: ['Hardcover'],
    availableCopies: 2,
  });

  const validationError = book.validateSync();
  assert.equal(validationError, undefined);
  assert.equal(book.coverUrl, `/api/books/${fakeId}/cover`);
  assert.ok(!book.coverUrl.startsWith('http'));
});

test('User schema validates name, email, and password length', () => {
  const badUser = new User({
    name: 'A',
    email: 'not-an-email',
    password: '123',
  });
  const err = badUser.validateSync();
  assert.ok(err);
  assert.ok(err.errors.name);
  assert.ok(err.errors.email);
  assert.ok(err.errors.password);
});

test('protect middleware blocks requests without valid JWT', async () => {
  const createRes = () => {
    const res = {
      statusCode: 200,
      body: null,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(payload) {
        this.body = payload;
        return this;
      },
    };
    return res;
  };

  const res1 = createRes();
  let nextCalled = false;
  await protect({ headers: {} }, res1, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, false);
  assert.equal(res1.statusCode, 401);

  const res2 = createRes();
  await protect({ headers: { authorization: 'Bearer invalid.jwt.token' } }, res2, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, false);
  assert.equal(res2.statusCode, 401);

  const signed = jwt.sign({ id: '12345' }, env.jwtSecret, { expiresIn: '1h' });
  const decoded = jwt.verify(signed, env.jwtSecret);
  assert.equal(decoded.id, '12345');
});
