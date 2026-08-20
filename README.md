# Maison Noir — Luxury Fashion E-Commerce

Full-stack luxury fashion e-commerce platform. **Frontend:** React 18 + Vite + Tailwind + Framer Motion. **Backend:** Node.js + Express + Prisma + SQLite.

## Demo Accounts

| Role  | Email              | Password     |
|-------|--------------------|--------------|
| User  | demo@example.com   | Demo123456   |
| Admin | admin@example.com  | Admin123456  |

## Setup

```bash
# 1. Install all dependencies
npm run install:all

# 2. Configure environment
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# 3. Set up database (creates SQLite + seeds demo data)
npm run db:setup

# 4. Run dev servers
npm run dev
# Frontend: http://localhost:5173
# Backend:  http://localhost:5000
```

## Project Structure

```
maison-noir/
├── backend/
│   ├── src/server.js          # Express entry
│   ├── src/lib/prisma.js      # Prisma client
│   ├── src/middlewares/       # auth, admin, error, upload
│   ├── src/routes/            # API routes
│   ├── src/services/          # uploadService
│   ├── src/utils/             # helpers
│   ├── prisma/schema.prisma   # DB schema
│   ├── prisma/seed.js         # Seed data
│   └── uploads/               # Uploaded files
├── frontend/
│   ├── src/pages/             # Storefront & admin pages
│   ├── src/components/        # Reusable components
│   ├── src/layouts/           # Store & admin layouts
│   ├── src/context/           # React contexts
│   ├── src/lib/api.js         # API client
│   └── src/App.jsx            # Routes
└── .env.example
```

## Key Features

- **Hero video** with fallback image, gradient overlay, parallax scroll
- **Product cards** with hover image swap, badges (NEW/SALE/BEST SELLER), quick view
- **Product detail** with gallery (zoom, fullscreen, video), size/color variants, stock alerts
- **Search** with autocomplete, history, popular searches
- **Filters** (category, brand, size, color, price, rating, sort)
- **Cart** with coupon, qty adjustment, real-time totals
- **Wishlist** saved to database
- **Checkout** with COD/bank transfer/online payment
- **Admin dashboard** with stats, charts, product management (camera capture + upload + video), orders, customers, coupons, reviews, settings
- **AI Stylist** — natural language product search & outfit suggestions
- **Lookbook** with product popups
- **Dark/Light mode**, custom cursor, loading animation, cookie banner
- **Security:** bcrypt, JWT, rate limiting, Helmet, CORS, file validation

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login user |
| POST | `/api/auth/admin-login` | Login admin |
| GET  | `/api/products` | List products (filters) |
| GET  | `/api/products/:slug` | Product detail |
| GET  | `/api/search?q=` | Search |
| GET  | `/api/cart` | Get cart |
| POST | `/api/cart` | Add to cart |
| GET  | `/api/wishlist` | Get wishlist |
| POST | `/api/orders` | Create order |
| POST | `/api/reviews` | Create review |
| GET  | `/api/coupons/validate?code=` | Validate coupon |
| POST | `/api/upload/images` | Upload images |
| POST | `/api/upload/video` | Upload video |
| GET  | `/api/settings/public` | Public settings |
| POST | `/api/newsletter` | Subscribe |
| POST | `/api/ai/stylist` | AI stylist query |
| GET  | `/api/admin/stats` | Dashboard stats |
| GET  | `/api/admin/products` | Admin products |
| POST | `/api/admin/products` | Create product |
| PUT  | `/api/admin/products/:id` | Update product |
| DELETE | `/api/admin/products/:id` | Delete product |
| GET  | `/api/admin/orders` | Admin orders |
| GET  | `/api/admin/customers` | Admin customers |
| GET  | `/api/admin/reviews` | Admin reviews |

## Admin Guide

1. Login at `/login` with `admin@example.com` / `Admin123456`
2. Go to `/admin` for the dashboard
3. **Add Product:** Products → Add Product → fill details → upload images (drag & drop or camera) → add variants → save
4. **Upload Video:** In product form, click "Upload Video" or set hero video in Settings
5. **Manage Orders:** Orders → click order → update status/payment
6. **Settings:** Change brand name, colors, hero video, shipping, tax, contact, social links

## Production Build

```bash
npm run build
# Frontend: frontend/dist/
# Backend:  backend/dist/
```

## Environment Variables (.env.example)

```
DATABASE_URL="file:./dev.db"
JWT_SECRET="your_jwt_secret"
SESSION_SECRET="your_session_secret"
PORT=5000
UPLOAD_PROVIDER="local"
FRONTEND_URL="http://localhost:5173"
```

## License

MIT