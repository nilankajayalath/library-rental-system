# Library & Book Rental Management System

MERN stack web app for browsing a library catalog, managing a rental cart, checking out book rentals, and sending order confirmation emails.

## Stack

- **Backend:** Node.js, Express, MongoDB, Mongoose, MongoDB GridFS, Multer, JWT, bcryptjs, Nodemailer
- **Frontend:** React 18, React Router v6, Vite

## What's Implemented

- **Auth (`/api/auth`):** Registration (`name`, `email`, `password`), login, password hashing with `bcryptjs`, and JWT protection on private routes.
- **Catalog & GridFS Covers (`/api/books`):** Seeded with 24 books across `Fiction`, `Non-Fiction`, `Academic`, and `Comics`. Cover images are uploaded with Multer (`memoryStorage`) and stored in MongoDB GridFS (`covers` bucket), streamed through `/api/books/:id/cover` without external image URLs.
- **Search, Filters & Pagination:** Search across title, author, and description (`?search=`), filter by `category`, `format`, and `availability` (`available` or `all`) simultaneously, plus pagination (`?page=1&limit=10`).
- **Rental Cart (`/api/cart`):** Works before login using `localStorage`, and merges automatically into the user's MongoDB cart once they log in or register.
- **Checkout & Orders (`/api/orders`):** Mock checkout using a flat per-book fee (`FLAT_RENTAL_FEE=5`, 14-day due date), atomic stock decrement, `RentalOrder` persistence, and cart clearing.
- **Confirmation Email:** Sends checkout summary (Order ID, rental date, due date, books, formats, quantities, total fee) via Nodemailer. Uses SMTP credentials if configured, or auto-creates an Ethereal test account for local testing.

## Prerequisites

- Node.js 18+ and npm
- MongoDB (local server or MongoDB Atlas URI)

## Setup & Installation

1. **Install dependencies**

```bash
npm run install:all
```

Or install manually in each folder:

```bash
cd backend && npm install
cd ../frontend && npm install
```

2. **Configure environment variables**

Copy `backend/.env.example` to `backend/.env` and update values if needed:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/library_rental_db
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=7d

FLAT_RENTAL_FEE=5
RENTAL_DAYS=14
AUTO_SEED=true
CLIENT_URL=http://localhost:5173

# Leave empty in local dev to auto-use an Ethereal test inbox
SMTP_HOST=
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
EMAIL_FROM="BookRent Library <noreply@bookrent.local>"
```

3. **Seed the database (optional)**

When `AUTO_SEED=true`, starting the backend seeds the 24 demo books and their GridFS cover images automatically if the collection is empty. To reset and re-seed manually:

```bash
cd backend
npm run seed
```

4. **Run the app**

Run backend and frontend in two terminals:

```bash
# Terminal 1 (Backend - http://localhost:5000)
cd backend
npm run dev

# Terminal 2 (Frontend - http://localhost:5173)
cd frontend
npm run dev
```

## Testing

Run backend unit tests:

```bash
cd backend
npm test
```

Verify frontend production build:

```bash
cd frontend
npm run build
```

When testing checkout locally without SMTP credentials, check the server console or the checkout confirmation screen for the Ethereal preview URL to view the sent confirmation email.

## API Routes

### Auth
- `POST /api/auth/register` — `{ name, email, password }`
- `POST /api/auth/login` — `{ email, password }`
- `GET /api/auth/me` — Current user *(JWT)*

### Books
- `GET /api/books` — `?search=&category=&format=&availability=available|all&page=1&limit=10`
- `GET /api/books/:id` — Single book details
- `GET /api/books/:id/cover` — Stream cover image from GridFS
- `GET /api/books/cover/:fileId` — Stream GridFS file by ID
- `POST /api/books` — Create book with `multipart/form-data` (`coverImage` file) *(JWT)*

### Cart *(JWT)*
- `GET /api/cart`
- `POST /api/cart` — `{ bookId, format, quantity }`
- `POST /api/cart/merge` — `{ items }`
- `PUT /api/cart/item` — `{ bookId, format, quantity }`
- `DELETE /api/cart/item` — `{ bookId, format }`
- `DELETE /api/cart`

### Orders *(JWT)*
- `POST /api/orders/checkout`
- `GET /api/orders/my`
- `GET /api/orders/:id`
