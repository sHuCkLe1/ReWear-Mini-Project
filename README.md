# ReWear – Community Clothing Exchange Platform

A modern, sustainable fashion platform that allows users to exchange clothes within their community. Built with React, Node.js, Express, and MongoDB.

![ReWear](https://img.shields.io/badge/ReWear-Community%20Exchange-22c55e)

## Features

- **Exchange System**: Swap items or use points (10 pts/item). Full lifecycle: pending → accepted → in progress → completed
- **Points**: Start with 20 pts, earn 5 pts per item listed
- **AI Clothing Detection**: TensorFlow.js + MobileNet validates uploads—rejects non-clothing images
- **Authentication**: JWT + **Gmail OTP email verification** (6-digit code, 10 min expiry; login blocked until verified)
- **Clothing Items**: Add, edit, delete items with image upload
- **Exchange System**: Request items from others; owners can accept or reject
- **Browse & Search**: Filter by category, size, and search
- **Dashboard**: Manage your items and exchange requests
- **Dark Mode**: Toggle between light and dark themes
- **Responsive**: Mobile and desktop friendly
- **Toast Notifications**: User feedback for actions

## Tech Stack

### Frontend
- React 18 + Vite
- Tailwind CSS
- React Router
- Axios
- React Hot Toast

### Backend
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- Multer (image uploads)
- TensorFlow.js + MobileNet (AI clothing detection)
- bcryptjs (password hashing)
- express-validator
- Nodemailer (Gmail SMTP for OTP)

## Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)

## Setup

### 1. Clone and install dependencies

```bash
# Install root + client + server deps
npm run install:all

# Or manually:
npm install
cd client && npm install
cd ../server && npm install
```

### 2. Environment variables

Create a `.env` file in the `server/` folder:

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/rewear
JWT_SECRET=your-super-secret-jwt-key-change-in-production
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# Gmail OTP (use an App Password, not your normal Gmail password)
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_16_character_app_password
```

Without `EMAIL_USER` / `EMAIL_PASS`, registration will fail after user creation (email send error). For local testing, configure Gmail: Google Account → Security → 2-Step Verification → App passwords.

For MongoDB Atlas, use your connection string:
```env
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/rewear
```

### 3. Run the application

From the project root:

```bash
npm run dev
```

This starts:
- **Backend** on http://localhost:5000
- **Frontend** on http://localhost:5173 (proxies API to backend)

Or run separately:

```bash
# Terminal 1 - Backend
npm run server

# Terminal 2 - Frontend
npm run client
```

### 4. Build for production

```bash
npm run build
npm start
```

## Project Structure

```
root/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── lib/
│   │   └── pages/
│   └── ...
├── server/                 # Node backend
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── uploads/            # Uploaded images
├── package.json
└── README.md
```

## API Endpoints

### Auth
- `POST /api/auth/register` – Register (sends OTP email; no JWT until verified)
- `POST /api/auth/verify-otp` – Verify email with OTP (returns JWT)
- `POST /api/auth/resend-otp` – Resend OTP (max 5 resends)
- `POST /api/auth/login` – Login (requires verified email)
- `GET /api/auth/me` – Current user (protected)

### Users
- `GET /api/users/profile` – Own profile (protected)

### Items
- `POST /api/items/analyze` – Pre-analyze image for AI category suggestion (optional)
- `GET /api/items` – List items (search, filter, paginate)
- `GET /api/items/featured` – Featured items
- `GET /api/items/my` – Current user's items (protected)
- `GET /api/items/:id` – Single item
- `POST /api/items` – Create item (protected)
- `PUT /api/items/:id` – Update item (protected)
- `DELETE /api/items/:id` – Delete item (protected)

### Exchanges (Swap & Points)
- `GET /api/exchanges/config` – Points config
- `POST /api/exchanges` – Create exchange (swap or points)
- `GET /api/exchanges` – List exchanges (protected)
- `PUT /api/exchanges/:id` – Accept/Reject (protected)
- `PUT /api/exchanges/:id/start` – Start exchange
- `PUT /api/exchanges/:id/complete` – Complete exchange
- `PUT /api/exchanges/:id/cancel` – Cancel exchange

### Requests (legacy)
- `POST /api/requests` – Create request (protected)
- `GET /api/requests` – List requests (protected)
- `PUT /api/requests/:id` – Accept/Reject (protected)

## License

MIT
