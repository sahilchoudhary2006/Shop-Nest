# ShopNest — Full-Stack MERN E-Commerce Platform

ShopNest is a full-stack e-commerce web application built with **MongoDB, Express.js, React, and Node.js**, featuring an editorial storefront, a Westside-inspired category mega-menu, smart search, JWT + Google OAuth authentication, single-use per-user promo coupons, server-verified Razorpay checkout, and a role-protected Admin Dashboard.

---

## Features

### Storefront & Shopping Experience
- **Editorial Homepage (`/`)**: Split hero section, brand pillars, dynamic category cards, **New Arrivals**, **Featured Products**, and promotional banner powered by live MongoDB data.
- **Westside-Inspired Category Navigation**: Full-width horizontal category bar (`NEW IN`, `WOMAN`, `MAN`, `TEENS`, `KIDS`, `HOME`, `BEAUTY`, `ACCESSORIES`) with hover/click desktop mega-menus, live store category counts, and a horizontally scrollable mobile accordion bar.
- **Smart Search & Filtering (`/shop`)**:
  - Predictive instant search dropdown in both the Navbar and Shop page with matching categories and product previews.
  - Multi-word, plural/stemming, related-term/synonym matching (e.g., `shoes` → sneakers/boots/mules, `skincare` → beauty/serums), and typo tolerance.
  - Collapsible filter sidebar for Category, Price range slider + Min/Max INR inputs, Minimum Rating, In-Stock toggle, and sorting (`Most Relevant`, `Newest`, `Price: Low to High`, `Price: High to Low`, `Highest Rated`).
- **Product Details (`/product/:id`)**: Studio product view, ratings/reviews summary, live stock status, stock-bounded quantity selector, expandable details/shipping accordions, and category-matched related products.
- **Global Back Navigation System**: Reusable `BackButton` component with internal SPA route history tracking so users return cleanly to the previous in-app page (or safe fallback on direct URL entry/refresh) without ever navigating outside ShopNest.

### Authentication & Security
- **Email/Password Auth**: Registration and login with bcrypt password hashing and 30-day JWT authentication.
- **Google OAuth (Google Identity Services)**: Reusable `GoogleLoginButton` verified server-side via `google-auth-library` (`POST /api/auth/google`) with audience validation, verified-email enforcement, safe existing-account linking, and strict `user`-only role assignment.
- **Protected & Role-Based Routes**: Customer routes (`/checkout`, `/orders`) and Admin routes (`/admin`) guarded on both frontend (`ProtectedRoute`) and backend (`protect`, `admin` middleware).

### Cart, Coupons, Checkout & Orders
- **Persistent Cart (`/cart`)**: `CartContext` + `localStorage` persistence with live catalog stock synchronization before checkout.
- **Single-Use Promo Coupons**: Server-validated coupons (`GET /api/coupons`, `POST /api/coupons/validate`) enforced **once per user account** atomically during checkout (`WELCOME10`, `NEST200`, `FESTIVE15`).
- **Secure Razorpay Checkout (`/checkout`)**:
  1. Server calculates subtotal, coupon discount, and final payable amount from MongoDB product prices.
  2. Backend creates a Razorpay order (`POST /api/payment/order`).
  3. Customer completes payment in Razorpay Checkout modal.
  4. Backend verifies HMAC SHA-256 signature (`POST /api/payment/verify`) and issues a short-lived signed `verificationToken`.
  5. ShopNest order (`POST /api/orders`) is created only after verified payment, atomically decrementing product stock and recording coupon redemption.
- **Order History (`/orders`)**: Displays order IDs, timestamps, itemized products, delivery address, payment ID, coupon savings, and status badges (`Pending`, `Shipped`, `Delivered`).

### Admin Dashboard (`/admin`)
- **Live Analytics**: Overview KPIs (`Total Revenue`, `Total Orders`, `Total Products`, `Registered Customers`) from `GET /api/analytics`, top-ordered products, and order status breakdown.
- **Products Management**: Searchable catalog table with Add/Edit modal supporting **Cloudinary** multipart image upload or external Image URL, category dropdown, and Delete actions.
- **Orders Management**: Filter by `All`, `Pending`, `Shipped`, `Delivered`, inspect full order details, and update order status (`PUT /api/orders/:id/status`).
- **Users Directory**: Searchable list of registered accounts (`GET /api/auth/users`).

---

## Tech Stack

- **Frontend:** React 19, Vite 6, Tailwind CSS v4, React Router DOM v7, Axios, Lucide React, Google Identity Services
- **Backend:** Node.js, Express 5, MongoDB, Mongoose 9, JWT (`jsonwebtoken`), `bcryptjs`, `google-auth-library`, Cloudinary, Multer, Razorpay, Nodemailer

---

## Project Structure

```text
ShopNest/
├── backend/
│   ├── config/          # MongoDB & Cloudinary configuration
│   ├── controllers/     # Auth, Products, Orders, Payments, Coupons, Analytics
│   ├── middleware/      # JWT protect, optionalProtect, admin role guard
│   ├── model/           # User, Product, Order, Coupon schemas
│   ├── routes/          # Express route definitions
│   ├── utils/           # Pricing/coupon calculator & Nodemailer helper
│   ├── seedProducts.js  # Seeds 140 products (20 per category)
│   ├── seedCoupons.js   # Seeds starter promo coupons
│   ├── .env.example
│   └── index.js
├── frontend/
│   ├── src/
│   │   ├── components/  # Navbar, CategoryNav, Footer, BackButton, GoogleLoginButton, Admin modals
│   │   ├── context/     # AuthContext, CartContext
│   │   ├── hooks/       # useDebounce
│   │   ├── layouts/     # MainLayout, AdminLayout
│   │   ├── pages/       # Home, Shop, ProductDetails, Cart, Checkout, Orders, Login, Register, AdminDashboard, Policy, NotFound
│   │   ├── services/    # Centralized Axios client & API modules
│   │   └── utils/       # Currency, date, and smart product search utilities
│   ├── .env.example
│   └── index.html
├── index.js             # Root entrypoint forwarding to backend/index.js
└── package.json
```

---

## Setup & Installation

### 1. Clone the repository
```bash
git clone https://github.com/sahilchoudhary2006/Shop-Nest.git
cd Shop-Nest
```

### 2. Backend Setup
```bash
cd backend
npm install
```
Create `backend/.env` based on [backend/.env.example](backend/.env.example):
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

EMAIL_USER=your_gmail_address
EMAIL_PASS=your_gmail_app_password

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

GOOGLE_CLIENT_ID=your_google_client_id
```

Seed initial products and promo coupons (optional):
```bash
node seedProducts.js
node seedCoupons.js
```

Start the backend server:
```bash
npm run dev
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
```
Create `frontend/.env` based on [frontend/.env.example](frontend/.env.example):
```env
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

Start the frontend development server:
```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

### 4. Google OAuth Configuration
1. Open [Google Cloud Console](https://console.cloud.google.com/) → **APIs & Services → OAuth consent screen** and configure your app (add test users while in Testing mode).
2. Under **Credentials → Create Credentials → OAuth client ID**, select **Web application**.
3. Add `http://localhost:5173` and `http://localhost` (plus your deployed frontend URL) under **Authorized JavaScript origins**.
4. Copy the **Client ID** into both `backend/.env` (`GOOGLE_CLIENT_ID`) and `frontend/.env` (`VITE_GOOGLE_CLIENT_ID`), then restart both servers. *(No Client Secret is needed in the frontend.)*

---

## Deploying on Render

### Backend (Web Service)
- **Root Directory:** `backend` *(or leave empty—the root `package.json` forwards `npm install` and `npm start` to `backend/`)*
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Environment Variables:** Add all keys from `backend/.env.example`.

### Frontend (Static Site)
- **Root Directory:** `frontend`
- **Build Command:** `npm install && npm run build`
- **Publish Directory:** `dist`
- **Rewrite Rule:** Add `/*` → `/index.html` (`Rewrite`) so React Router routes work on refresh.
- **Environment Variables:**
  - `VITE_API_URL=https://<your-render-backend>.onrender.com/api`
  - `VITE_GOOGLE_CLIENT_ID=<your-google-client-id>`

---

## API Reference

| Group | Method & Path | Access | Description |
| :--- | :--- | :--- | :--- |
| **Auth** | `POST /api/auth/register` | Public | Register a new customer account |
| **Auth** | `POST /api/auth/login` | Public | Login with email and password |
| **Auth** | `POST /api/auth/google` | Public | Verify Google ID token and issue ShopNest JWT |
| **Auth** | `GET /api/auth/users` | Admin | List all registered users |
| **Products** | `GET /api/products` | Public | Fetch all products |
| **Products** | `GET /api/products/:id` | Public | Fetch single product by ID |
| **Products** | `POST /api/products` | Admin | Create product (Cloudinary upload or URL) |
| **Products** | `PUT /api/products/:id` | Admin | Update product |
| **Products** | `DELETE /api/products/:id` | Admin | Delete product |
| **Coupons** | `GET /api/coupons` | Public / Optional JWT | List active coupons with per-user `alreadyUsed` flag |
| **Coupons** | `POST /api/coupons/validate` | Public / Optional JWT | Validate coupon against cart & single-use rules |
| **Payment** | `POST /api/payment/order` | Protected | Create server-calculated Razorpay order |
| **Payment** | `POST /api/payment/verify` | Protected | Verify Razorpay HMAC signature |
| **Orders** | `POST /api/orders` | Protected | Create verified order, decrement stock & mark coupon used |
| **Orders** | `GET /api/orders/myorders` | Protected | Get logged-in user's order history |
| **Orders** | `GET /api/orders` | Admin | Get all store orders |
| **Orders** | `PUT /api/orders/:id/status` | Admin | Update order status (`Pending`, `Shipped`, `Delivered`) |
| **Analytics** | `GET /api/analytics` | Admin | Get revenue, orders, products & users KPIs |
