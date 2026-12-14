const { Readable } = require('stream');
const mongoose = require('mongoose');
const { getGridFSBucket } = require('../config/db');

function uploadBufferToGridFS({ buffer, filename, contentType, metadata = {} }) {
  return new Promise((resolve, reject) => {
    const bucket = getGridFSBucket();
    const uploadStream = bucket.openUploadStream(filename, {
      contentType,
      metadata,
    });

    const readable = Readable.from(buffer);
    readable
      .pipe(uploadStream)
      .on('error', (err) => reject(err))
      .on('finish', () => resolve(uploadStream.id));
  });
}

async function findGridFSFile(fileId) {
  if (!mongoose.Types.ObjectId.isValid(fileId)) {
    return null;
  }
  const bucket = getGridFSBucket();
  const objectId = new mongoose.Types.ObjectId(fileId);
  const files = await bucket.find({ _id: objectId }).toArray();
  return files[0] || null;
}

async function streamGridFSFileToResponse(fileId, res) {
  const fileDoc = await findGridFSFile(fileId);
  if (!fileDoc) {
    return false;
  }

  const bucket = getGridFSBucket();
  res.setHeader('Content-Type', fileDoc.contentType || 'application/octet-stream');
  res.setHeader('Cache-Control', 'public, max-age=86400');

  return new Promise((resolve, reject) => {
    const downloadStream = bucket.openDownloadStream(fileDoc._id);
    downloadStream.on('error', (err) => reject(err));
    downloadStream.on('end', () => resolve(true));
    downloadStream.pipe(res);
  });
}

async function deleteGridFSFile(fileId) {
  if (!fileId || !mongoose.Types.ObjectId.isValid(fileId)) {
    return;
  }
  const bucket = getGridFSBucket();
  const objectId = new mongoose.Types.ObjectId(fileId);
  try {
    await bucket.delete(objectId);
  } catch (err) {
    if (!String(err.message).includes('File not found')) {
      throw err;
    }
  }
}

module.exports = {
  uploadBufferToGridFS,
  findGridFSFile,
  streamGridFSFileToResponse,
  deleteGridFSFile,
};
