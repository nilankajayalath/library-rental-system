const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const env = {
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/library_rental_db',
  jwtSecret: process.env.JWT_SECRET || 'dev_fallback_secret_change_me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  flatRentalFee: Number(process.env.FLAT_RENTAL_FEE) || 5,
  rentalDays: Number(process.env.RENTAL_DAYS) || 14,
  autoSeed: process.env.AUTO_SEED !== 'false',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.EMAIL_FROM || '"BookRent Library" <noreply@bookrent.local>',
  },
};

module.exports = env;
