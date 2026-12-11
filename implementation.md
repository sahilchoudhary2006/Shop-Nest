# ShopNest — Complete E-Commerce Implementation Plan

> **Status:** All Phases (1–9) Complete — Backend Fixed & Frontend Built & Running  
> **Workspace:** `c:\Users\sahil\OneDrive\Desktop\ShopNest`  
> **Frontend Target:** `frontend/` (React 19 + Vite + Tailwind CSS v4)  
> **Backend Location:** `backend/` (Node.js + Express 5 + Mongoose 9 + MongoDB — verified running on port 5000)

---

## 1. Phase 1 Audit: Existing Backend Inspection & Fixed Blockers

A full source-code audit of `backend/` was completed and all identified startup crashes, controller bugs, route typos, and schema mismatches have been fixed and verified against MongoDB.

### 1.1 Startup & Routing Blockers (`backend/index.js`, `backend/routes/*`)

| File | Line(s) | Issue | Required Fix |
| :--- | :--- | :--- | :--- |
| `backend/index.js` | 20–24 | All route mounts omit the leading `/` (`'api/auth'`, `'api/products'`, `'api/orders'`, `'api/payment'`, `'api/analytics'`), so Express never matches `/api/*` requests. | Add leading `/` to all five `app.use('/api/...', ...)` mounts. |
| `backend/index.js` | 23 | `require('./routes/paymentRoutes.js/index.js')` treats `paymentRoutes.js` as a directory and throws `MODULE_NOT_FOUND` on startup. | Change to `require('./routes/paymentRoutes')`. |
| `backend/routes/paymentRoutes.js` | 6 | Route typo: `router.post("/prder", createOrder)` instead of `"/order"`. | Rename route to `"/order"` and add `protect` middleware to both `/order` and `/verify`. |

### 1.2 Authentication Blockers (`backend/controllers/authController.js`, `backend/model/User.js`, `backend/middleware/authMiddleware.js`)

| File | Line(s) | Issue | Required Fix |
| :--- | :--- | :--- | :--- |
| `backend/controllers/authController.js` | 7–11 | `genrateToken` has misplaced parenthesis: `jwt.sign({ id }), process.env.JWT_SECRET, { expiresIn: '30d' }`. Throws `secretOrPrivateKey must have a value` and returns the options object instead of a JWT string. | Fix to `jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' })` and standardize function name to `generateToken`. |
| `backend/controllers/authController.js` | 30 | `const user = User.create(...)` is missing `await`, so `user` is an unresolved `Promise` (`user._id`, `user.name`, `user.role` are `undefined`). | Add `await`: `const user = await User.create(...)`. |
| `backend/controllers/authController.js` | 63 | `loginUser` reads `res.body` instead of `req.body` (`TypeError`). | Change to `req.body`. |
| `backend/controllers/authController.js` | 66 | Calls `User.findone({ email })` (wrong casing; throws `TypeError`). | Change to `User.findOne({ email })`. |
| `backend/controllers/authController.js` | 68 | Typo `passsword` (3 `s`s) throws `ReferenceError`. | Change to `password`. |
| `backend/controllers/authController.js` | 75 | Calls `generateToken(user._id)` while function was defined as `genrateToken` (`ReferenceError`). | Rename definition and all calls to `generateToken`. |
| `backend/controllers/authController.js` | 33–39 | Generates a random 6-digit `otp` and emails it, but never saves the OTP or provides a verification endpoint (`User.verified` stays `false`). | Document behavior (non-blocking for login) or optionally add OTP verification if desired; note `sendEmail` catches SMTP errors internally. |
| `backend/model/User.js` | 13 | Typo `unqiue: true` instead of `unique: true`. | Change to `unique: true` (and optionally add `{ timestamps: true }` for user join dates). |
| `backend/middleware/authMiddleware.js` | 11–12 | If a deleted user presents a valid JWT, `req.user` is `null` and `next()` still runs, causing downstream crashes. | Return `401` if `!req.user`; return after `next()` to avoid fallthrough. |

### 1.3 Product Blockers (`backend/controllers/productController.js`)

| File | Line(s) | Issue | Required Fix |
| :--- | :--- | :--- | :--- |
| `backend/controllers/productController.js` | 1, 17, 61, 88 | Module import is named `const product = require("../model/Product")`, and `getProductById`, `updateProduct`, and `deleteProduct` declare `const product = await product.findById(...)`, throwing `ReferenceError: Cannot access 'product' before initialization`. | Rename imported model to `Product` (PascalCase) and use distinct local variable names (`foundProduct` or lowercase `product`). |
| `backend/controllers/productController.js` | 65, 67 | `price \|\| product.price` and `stock \|\| product.stock` prevent updating `stock` (or `price`) to `0`. | Check `stock !== undefined` and `price !== undefined`. |
| `backend/controllers/productController.js` | 90 | Calls `await product.remove()`, which was removed in Mongoose 7+ (`backend` uses `mongoose ^9.13.2`). | Replace with `await product.deleteOne()` (or `Product.findByIdAndDelete`). |
| `backend/controllers/productController.js` | 32–38 | If no `req.file` is uploaded during `createProduct`, `imageUrl` defaults to `''`, failing `Product` schema `required: true`. Also `multer` temp files in `uploads/` are never cleaned up after Cloudinary upload. | Validate `req.file` (or allow fallback `imageUrl` in body) and `fs.unlink` temp files in `finally`. |

### 1.4 Order & Schema Blockers (`backend/model/Order.js`, `backend/controllers/orderController.js`)

| File | Line(s) | Issue | Required Fix |
| :--- | :--- | :--- | :--- |
| `backend/model/Order.js` | 66 | **Missing `module.exports = mongoose.model("Order", orderSchema);`!** Importing `Order` returns `{}`. | Export `mongoose.model("Order", orderSchema)`. |
| `backend/model/Order.js` vs `orderController.js` | Schema vs lines 7–17, 34, 46–47 | `Order.js` defines `user`, `products: [{ product, quantity }]`, and `totalPrice`. `orderController.js` reads/populates `items` (`items.productId`), `totalAmount`, and `userId`. | Align `orderController.js` to `Order.js` (`products`, `totalPrice`, `user`) and populate `"user"` and `"products.product"`. |
| `backend/controllers/orderController.js` | 11 | `const order = new order(...)` throws `ReferenceError: Cannot access 'order' before initialization`. | Use `new Order(...)`. |
| `backend/controllers/orderController.js` | 7–18 | Security & inventory gaps: trusts client `totalAmount`, does not check/decrement `Product.stock`, and does not verify Razorpay payment before saving. | Recompute `totalPrice` from `Product` DB prices, validate and atomically decrement `stock`, and accept verified `paymentId` (with server-side check/signature verification). |
| `backend/model/Order.js` | 60 | Status enum is `['Pending', 'shipped', 'Delivered']` (lowercase `'shipped'`). | Standardize to `['Pending', 'Shipped', 'Delivered']` (or keep frontend synced with exact backend enum). |

### 1.5 Payment & Analytics Blockers (`backend/controllers/paymentController.js`, `backend/controllers/analyticsController.js`)

| File | Line(s) | Issue | Required Fix |
| :--- | :--- | :--- | :--- |
| `backend/controllers/paymentController.js` | 3, 5 | Broken unused import `const { options } = require("../routes/productRoutes")` and undeclared `dotenv = ...`. | Remove unused import; properly `require("dotenv").config()`. |
| `backend/controllers/paymentController.js` | 16 | `amount: req.body.amount * 100` trusts client-supplied amount and lacks `Math.round(...)` / validation. | Validate `items` server-side from MongoDB `Product` prices (or validate numeric `amount > 0` with `Math.round`), and pass `RAZORPAY_KEY_ID` safely (or via `VITE_RAZORPAY_KEY_ID` / `/api/payment/key`). |
| `backend/controllers/analyticsController.js` | 31 | **Missing `module.exports = { getAdminStats };`!** Express crashes on startup when mounting `analyticsRoutes.js`. | Add `module.exports = { getAdminStats };`. |
| `backend/controllers/analyticsController.js` | 13–20 | Aggregates `{ $sum: { $multiply: ['$quantity', '$price'] } }` on `Order` documents, where `$quantity` and `$price` do not exist at root level, returning `totalRevenue: 0`. | Sum `'$totalPrice'` across orders (`{ $sum: '$totalPrice' }`). |

---

## 2. Verified Backend API Contract (Post-Fix Target)

Base URL: `http://localhost:5000/api` (`VITE_API_URL=http://localhost:5000/api`)

| Domain | Method & Endpoint | Auth | Request Payload | Response Shape |
| :--- | :--- | :--- | :--- | :--- |
| **Auth** | `POST /api/auth/register` | Public | `{ name, email, password }` | `{ _id, name, email, role, token }` |
| **Auth** | `POST /api/auth/login` | Public | `{ email, password }` | `{ _id, name, email, role, token }` |
| **Auth** | `GET /api/auth/users` | Admin | — | `User[]` (without `password`) |
| **Products** | `GET /api/products` | Public | — | `Product[]` |
| **Products** | `GET /api/products/:id` | Public | — | `Product` |
| **Products** | `POST /api/products` | Admin | `multipart/form-data` (`name, price, description, category, stock, image`) | `Product` (`201`) |
| **Products** | `PUT /api/products/:id` | Admin | `multipart/form-data` (fields + optional `image`) | `Product` |
| **Products** | `DELETE /api/products/:id` | Admin | — | `{ message }` |
| **Payment** | `POST /api/payment/order` | Protected | `{ amount }` (or `{ items }` computed server-side) | Razorpay Order `{ id, amount, currency, ... }` |
| **Payment** | `POST /api/payment/verify` | Protected | `{ razorpay_order_id, razorpay_payment_id, razorpay_signature }` | `{ message, verified: true }` |
| **Orders** | `POST /api/orders` | Protected | `{ products: [{ product, quantity }], address, paymentId, totalPrice }` | `{ message, order }` |
| **Orders** | `GET /api/orders/myorders` | Protected | — | `Order[]` (populated `products.product`) |
| **Orders** | `GET /api/orders` | Admin | — | `Order[]` (populated `user`, `products.product`) |
| **Orders** | `PUT /api/orders/:id/status` | Admin | `{ status }` (`'Pending' \| 'Shipped' \| 'Delivered'`) | `{ message, order }` |
| **Analytics** | `GET /api/analytics` | Admin | — | `{ totalUsers, totalOrders, totalProducts, totalRevenue }` |

### Data Honesty Constraints (No Invented Features)
- **Product model fields:** `_id`, `name`, `price`, `description`, `category`, `stock`, `imageUrl`, `createdAt`, `ratings`, `numOfReviews`.
  - No `sizes`, `colors`, or `brand` exist in `Product.js` — Shop filters and Product Details will only expose real attributes (`category`, `price`, `ratings`, `stock` availability, `quantity`).
- **Cart persistence:** No cart API exists in backend. Cart lives in `CartContext` + `localStorage`, checking `product.stock` before adding/incrementing and before checkout.
- **Best-Selling section on Homepage (`/`):** `Product.js` has no `sold` count and `GET /api/orders` is admin-only. Therefore, `/` will showcase **New Arrivals** (sorted by `createdAt` desc), **Featured / Top Rated** (sorted by `ratings` desc where `ratings > 0`, or curated from live products), and **Categories** (derived dynamically from fetched products), rather than fabricating best-seller numbers. Real top-selling product rankings will be computed in the **Admin Dashboard** from `GET /api/orders`.
- **Currency:** Backend Razorpay controller uses `"INR"` (`currency: "INR"`). Frontend prices will format cleanly in INR (`₹`, via a centralized `formatCurrency` helper) for consistency with Razorpay checkout.

---

## 3. Design System & Visual Direction

Synthesizing the 5 reference inspirations (editorial warmth + crisp minimalist storefront + clear admin analytics) into a cohesive **ShopNest** identity:

- **Brand Aesthetic:** Warm Modern Editorial Commerce — understated luxury, generous whitespace, sharp hierarchy, zero clutter.
- **Color Palette:**
  - **Primary Canvas:** `#FAFAF8` (warm off-white) & `#FFFFFF` (cards / surfaces)
  - **Secondary Neutral:** `#F2EFE9` (stone/linen accent panels & editorial cards)
  - **Image Backdrop:** `#F3F4F6` (neutral studio product framing)
  - **Primary Ink:** `#141413` (deep charcoal)
  - **Secondary Ink:** `#5C5A55` (warm slate) & `#8C8982` (muted labels)
  - **Primary Accent:** `#B8863B` (warm burnished gold/amber for editorial highlights & active badges)
  - **Primary Action:** `#141413` (solid dark buttons with `#2A2926` hover) & `#B8863B` pill CTAs on editorial surfaces
  - **Semantic:** Success `#1E7E5A`, Warning `#C27D1A`, Danger `#C43C35`, Border `#E7E4DD`
- **Typography:**
  - **Display / Editorial Headings:** `Playfair Display` or `Instrument Serif` (loaded via Google Fonts) for hero & section editorial accents.
  - **UI & Body:** `Inter` or `Plus Jakarta Sans` with `tabular-nums` for prices, quantities, and admin metrics.
- **Layout & Motion:**
  - Max container width `1280px` (`max-w-7xl`), generous section padding (`py-16` to `py-24`).
  - Subtle hover image zoom (`scale-[1.03] transition-transform duration-500`), crisp 1px borders (`border-[#E7E4DD]`), skeleton loaders matching exact card proportions.

### Page-by-Page Visual Blueprint (Aligned to Reference Screens)
1. **Homepage (`/`):**
   - Slim dark announcement bar + sticky white/translucent Navbar (`ShopNest` wordmark, `Home`, `Shop`, `Categories` dropdown, inline/modal search, Account menu, Cart badge).
   - Editorial split Hero (inspired by Reference 1): Left featured collection card + editorial quote/story panel, right asymmetric imagery + bold serif headline + primary CTA (`Explore Collection`).
   - Two-column numbered brand pillars (`01 Curated Quality`, `02 Crafted for Everyday`) + dynamic Category strip.
   - **New Arrivals** (latest 4 products from `GET /api/products`) & **Top Rated / Featured** (4 products) + mid-page promotional banner + dark minimalist Footer.
2. **Shop (`/shop`):**
   - Inspired by Reference 2: Centered search bar, horizontal category tabs (`All Products` + dynamic categories from backend + `Clear Filters`), sort dropdown (`Newest`, `Price: Low to High`, `Price: High to Low`, `Highest Rated`).
   - Collapsible left filter sidebar: **Category**, **Price Range** (min/max inputs + slider), **Minimum Rating** (5★ down to 1★), and **In Stock Only** toggle.
   - Responsive 3-column product grid with loading skeletons and clean empty state when DB has 0 products or 0 filter matches.
3. **Product Details (`/product/:id`):**
   - Inspired by Reference 5: Breadcrumb (`Home / Shop / Category / Name`), left large studio image frame, right column with title, star rating + `numOfReviews`, description, formatted price, live stock badge (`In Stock (N)` / `Low Stock` / `Out of Stock`), quantity `- / +` stepper capped at `stock`, full-width dark `Add to Cart` button, and interactive accordions (`Product Details`, `Shipping & Delivery`, `Returns & Care`).
   - Below: **Related Products** grid (same `category`, excluding current product).
4. **Cart (`/cart`) & Checkout (`/checkout`):**
   - Inspired by Reference 3: Clean 3-step progress bar (`1. Shopping Cart` → `2. Checkout Details` → `3. Order Complete`).
   - `/cart`: Line items table (image, title, remove button, quantity `- / +` bounded by live stock, unit price, line subtotal) + sticky `Order Summary` card. Validates stock via `GET /api/products` before advancing to checkout.
   - `/checkout` (Protected): Left shipping address form (`fullName, street, city, state, postalCode, country` matching `Order.js` schema), payment method (`Razorpay Secure Checkout`), right order summary, Razorpay checkout modal launch, processing/verification/failure states, and Order Confirmation view (`Step 3`) with Order ID and link to `/orders`.
5. **Orders (`/orders`):**
   - Protected route fetching `GET /api/orders/myorders`.
   - Order cards showing Order ID, created date, status badge (`Pending`, `Shipped`, `Delivered`), itemized products with thumbnails/quantities/prices, shipping address summary, payment ID, and total paid.
6. **Admin Dashboard (`/admin`):**
   - Inspired by Reference 4: Protected by `role === 'admin'`. Dedicated `AdminLayout` with collapsible sidebar (`Overview`, `Products`, `Orders`, `Users`, `Back to Store`, `Logout`).
   - **Overview:** 4 KPI cards from `GET /api/analytics` (`totalRevenue`, `totalOrders`, `totalProducts`, `totalUsers`), Recharts/SVG visualizations derived strictly from real `/api/orders` & `/api/products` data (Order Status Breakdown + Revenue by Order Date / Top Ordered Products), and Recent Orders table.
   - **Products Management:** Searchable product table + Add/Edit Product modal/drawer with Cloudinary multipart image upload (`FormData` field `image`), live image preview, and Delete confirmation.
   - **Orders Management:** Full orders table from `GET /api/orders` with customer details, order items modal/drawer, and inline status update (`PUT /api/orders/:id/status`).
   - **Users Management:** Registered users directory from `GET /api/auth/users` with role badges and search.

---

## 4. Frontend Tech Stack & Architecture

- **Framework:** React 19 + Vite (`frontend/`)
- **Styling:** Tailwind CSS (v4 or v3 with custom theme tokens in `index.css`)
- **Routing:** `react-router-dom` v7
- **HTTP Client:** `axios` (centralized instance with JWT request interceptor & normalized 401/error response interceptor)
- **Icons:** `lucide-react`
- **State:** `AuthContext` (JWT + user session persisted cleanly; no passwords stored) & `CartContext` (`localStorage`-synced cart with stock-aware mutations)

### Directory Structure

```text
frontend/
├── .env                          # VITE_API_URL, VITE_RAZORPAY_KEY_ID
├── index.html                    # Google Fonts (Playfair Display + Inter) + Razorpay checkout.js script
├── package.json
├── vite.config.js
└── src/
    ├── assets/
    ├── components/
    │   ├── Navbar.jsx
    │   ├── Footer.jsx
    │   ├── ProductCard.jsx
    │   ├── ProductGrid.jsx
    │   ├── Loading.jsx           # Spinner + ProductCardSkeleton + PageSkeleton
    │   ├── ProtectedRoute.jsx    # Supports requireAdmin prop
    │   ├── CheckoutStepper.jsx
    │   └── admin/
    │       ├── AdminSidebar.jsx
    │       ├── ProductFormModal.jsx
    │       └── OrderDetailsModal.jsx
    ├── context/
    │   ├── AuthContext.jsx
    │   └── CartContext.jsx
    ├── hooks/
    │   └── useDebounce.js
    ├── layouts/
    │   ├── MainLayout.jsx
    │   └── AdminLayout.jsx
    ├── pages/
    │   ├── Home.jsx
    │   ├── Shop.jsx
    │   ├── ProductDetails.jsx
    │   ├── Login.jsx
    │   ├── Register.jsx
    │   ├── Cart.jsx
    │   ├── Checkout.jsx
    │   ├── Orders.jsx
    │   ├── AdminDashboard.jsx
    │   └── NotFound.jsx
    ├── services/
    │   ├── api.js
    │   ├── authService.js
    │   ├── productService.js
    │   ├── orderService.js
    │   ├── paymentService.js
    │   └── analyticsService.js
    ├── utils/
    │   ├── formatCurrency.js
    │   └── formatDate.js
    ├── App.jsx
    ├── index.css
    └── main.jsx
```

---

## 5. Phased Execution Roadmap

### Phase 1: Backend Inspection & Blocker Identification *(Completed)*
- Audited all files in `backend/config`, `backend/model`, `backend/middleware`, `backend/routes`, `backend/controllers`, `backend/utils`, and `backend/index.js`.
- Documented all startup crashes, controller bugs, and schema mismatches in Section 1 above.
- **Gate before Phase 3/5/7 integration:** Apply approved backend fixes (or confirm user fixes them) and verify `node index.js` boots cleanly and connects to MongoDB.

### Phase 2: Frontend Setup & Design System
- Scaffold `frontend/` with Vite + React + Tailwind CSS + `react-router-dom` + `axios` + `lucide-react`.
- Configure `frontend/.env` (`VITE_API_URL=http://localhost:5000/api`) and typography/color tokens in `index.html` and `src/index.css`.
- Implement `src/services/api.js` and utility helpers (`formatCurrency.js`, `formatDate.js`).
- Build reusable `Loading.jsx` (skeletons + spinners) and `MainLayout.jsx`.

### Phase 3: Navbar, Footer & Homepage
- Build `Navbar.jsx` (announcement bar, brand logo, navigation links, search bar redirecting to `/shop?q=...`, auth dropdown/icon, live cart count badge, mobile drawer).
- Build `Footer.jsx` (brand summary, shop links, support links, copyright).
- Build `ProductCard.jsx` and `ProductGrid.jsx`.
- Build `Home.jsx` fetching live products from `GET /api/products` (editorial split hero, numbered brand pillars, dynamic category cards, New Arrivals, Featured/Top-Rated products, promotional banner, empty-DB state).

### Phase 4: Shop & Product Details
- Build `productService.js` (`getProducts`, `getProductById`, `createProduct`, `updateProduct`, `deleteProduct`).
- Build `Shop.jsx` with client-side search (`useDebounce`), category tabs/sidebar, price range filter, rating filter, in-stock toggle, sorting (`newest`, `price-asc`, `price-desc`, `rating`), loading skeletons, and empty states.
- Build `ProductDetails.jsx` fetching `GET /api/products/:id`, displaying stock status, quantity selector bounded by `stock`, add-to-cart feedback, accordion details, and category-matched related products.

### Phase 5: Authentication & Route Protection
- Build `authService.js` (`register`, `login`, `getUsers`).
- Build `AuthContext.jsx` managing JWT token & user profile (`_id, name, email, role`), auto-attaching token via `api.js` interceptor, and clearing session on `401` or logout.
- Build `ProtectedRoute.jsx` (supports customer auth and `requireAdmin` role check).
- Build `Login.jsx` and `Register.jsx` with client validation, inline API error messages, and redirect-after-login support.

### Phase 6: Cart & Checkout
- Build `CartContext.jsx` with `localStorage` persistence, stock limit enforcement, `addToCart`, `removeFromCart`, `updateQuantity`, `clearCart`, `subtotal`, and `totalItems`.
- Build `CheckoutStepper.jsx` and `Cart.jsx` (line items, stock validation check before proceeding, summary panel, empty cart state).
- Build `Checkout.jsx` address form matching `Order.js` (`fullName, street, city, state, postalCode, country`) and order summary panel.

### Phase 7: Razorpay Payment & Orders
- Include Razorpay Checkout script (`https://checkout.razorpay.com/v1/checkout.js`) and `paymentService.js` (`createRazorpayOrder`, `verifyPayment`) + `orderService.js` (`createOrder`, `getMyOrders`, `getAllOrders`, `updateOrderStatus`).
- Wire secure checkout sequence:
  1. `POST /api/payment/order` → receive Razorpay `order.id` and `amount`.
  2. Open Razorpay Checkout modal.
  3. On payment handler callback, `POST /api/payment/verify` with `razorpay_order_id`, `razorpay_payment_id`, `razorpay_signature`.
  4. Only after HTTP 200 verification, call `POST /api/orders`.
  5. Clear cart and render Step 3 Order Confirmation view; handle dismissal/failure states cleanly without clearing cart.
- Build `Orders.jsx` (`GET /api/orders/myorders`) displaying order history, line items, status badges, and payment details.

### Phase 8: Admin Dashboard
- Build `analyticsService.js` (`getAdminStats`) and `AdminLayout.jsx` + `AdminSidebar.jsx`.
- Build `AdminDashboard.jsx` with tab/sub-route views:
  - **Overview:** KPI cards (`totalRevenue`, `totalOrders`, `totalProducts`, `totalUsers`), real-data charts (derived from `/api/orders` & `/api/products`), recent orders.
  - **Products:** List, Create (`POST /api/products` with `multipart/form-data` Cloudinary upload), Edit (`PUT /api/products/:id`), Delete (`DELETE /api/products/:id`).
  - **Orders:** All orders (`GET /api/orders`), detail modal, status updater (`PUT /api/orders/:id/status`).
  - **Users:** User table (`GET /api/auth/users`).

### Phase 9: Responsive Testing, Verification & Polish
- Verify end-to-end flows against running `backend/` + MongoDB (Register, Login, Browse, Filter, Cart, Razorpay Test Checkout, Orders, Admin CRUD).
- Test mobile (`375px`), tablet (`768px`), and desktop (`1280px+`) breakpoints across all pages and modals.
- Check browser console & network tab for zero uncaught errors, 404s, or layout overflow.



