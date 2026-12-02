Sundarban Honey Project

A full-stack MERN (MongoDB, Express, React, Node.js) e-commerce marketplace and heritage storefront for wild honey, honeycomb, beeswax, and assorted gift boxes sourced directly from the Sundarbans.

Features Storefront & Buyer Experience Landing & Heritage Sections: Hero slider, Sundarbans story, harvest journey, featured products, testimonials, and newsletter sections. Marketplace & Product Catalog: Browse and search products across categories (Wild Honey, Honeycomb, Beeswax, Gift Boxes). Shopping Cart & Checkout Modal: Quantity management, automatic delivery fee calculation (free delivery over ₹1,000, ₹60 otherwise), dynamic UPI QR code generation, and Razorpay card/payment integration. Buyer Dashboard: Order history, total spend summary, wishlist management, and account details. Admin & Collector (Seller) Ecosystem Role-Based Authentication: JWT and cookie-based authentication supporting buyer, seller, and admin roles with bcryptjs password hashing. Admin Dashboard: Manage categories (create, list, update, delete), manage products (create, list, update, delete, stock & weight), and monitor orders. Collector Verification & Profiles: Support for Sundarban honey collectors (village, forestZone, experience, forestPermitNumber) with admin verification workflows (pending, verified, rejected). Additional Backend APIs: Reviews, wishlists, coupons, blogs, PDF invoice generation (pdfkit), email notifications (nodemailer), and media uploads (multer + cloudinary). Tech Stack Frontend: React 18, Vite, Redux Toolkit, React Router v6, Framer Motion, Lucide React, React Hot Toast, QRCode Backend: Node.js (ES Modules), Express, Mongoose, JSON Web Token (jsonwebtoken), bcryptjs, Helmet, CORS, Morgan, Express Rate Limit Database: MongoDB Payments & Services: Razorpay, Cloudinary, Nodemailer, PDFKit Project Structure text Sunderban Honey Project/ ├── backend/ │ ├── config/ # Database & Cloudinary configuration │ ├── controllers/ # Route handlers (auth, products, orders, payments, etc.) │ ├── middleware/ # Auth, validation, upload, and error-handling middleware │ ├── models/ # Mongoose schemas (User, Product, Order, Category, Blog, Coupon, Review, Wishlist) │ ├── routes/ # Express API route definitions │ ├── utils/ # Email, token, invoice, API features, and error utilities │ ├── seeder.js # Database seeder for admin, sellers, categories, products, and blogs │ └── server.js # Express application entry point └── frontend/ ├── src/ │ ├── api/ # API slice configuration │ ├── app/ # Redux store setup │ ├── components/ # Common (Navbar, Footer, ProtectedRoute) & Home sections │ ├── features/ # Redux slices (auth, cart, orders, payment, products, users) │ ├── pages/ # Pages & dashboards (Home, Marketplace, Cart, Login, Register, Buyer & Admin Dashboards) │ ├── styles/ # Global, animation, and honeycomb styles │ └── utils/ # Razorpay client utilities └── vite.config.js # Vite config with /api proxy to backend Getting Started Prerequisites Node.js (v18+ recommended) MongoDB (local instance or MongoDB Atlas connection URI)

Clone the Repository bash git clone cd "Sunderban Honey Project"
Backend Setup bash cd backend npm install
Create a .env file inside backend/ with the following variables:

env NODE_ENV=development PORT=5000 MONGO_URI=mongodb://127.0.0.1:27017/Sunderban_Honey_Project FRONTEND_URL=http://localhost:5173 JWT_SECRET=your_jwt_secret_key JWT_EXPIRE=7d COOKIE_EXPIRE=7

Email (Nodemailer SMTP)
SMTP_HOST=smtp.gmail.com SMTP_PORT=587 SMTP_USER=your_email@example.com SMTP_PASS=your_app_password

Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name CLOUDINARY_API_KEY=your_api_key CLOUDINARY_API_SECRET=your_api_secret

Razorpay
RAZORPAY_KEY_ID=your_razorpay_key_id RAZORPAY_KEY_SECRET=your_razorpay_key_secret RAZORPAY_WEBHOOK_SECRET=your_razorpay_webhook_secret

Seed the database with sample data (optional, clears existing Users, Products, Categories, and Blogs):

bash npm run seed

Start the backend development server:

bash npm run dev

The API server runs on http://localhost:5000.

Frontend Setup
Open a new terminal from the project root:

bash cd frontend npm install npm run dev

The frontend runs on http://localhost:5173 and proxies /api requests to http://localhost:5000.

Available Scripts Backend (backend/) npm run dev — Start the Express server with Nodemon npm start — Start the Express server with Node npm run seed — Seed MongoDB via seeder.js Frontend (frontend/) npm run dev — Start the Vite development server npm run build — Build the production bundle npm run preview — Preview the production build locally API Overview

All backend endpoints are mounted under /api:

Prefix Purpose /api/auth Registration, login, logout, profile, and password updates /api/users Seller profiles, pending seller verification, and admin user management /api/products Product listing, featured items, details, and admin CRUD /api/categories Category listing and admin CRUD /api/orders Order creation, buyer/seller/admin views, status updates, and cancellation /api/payment Razorpay key, order creation, UPI QR generation, verification, and webhooks /api/reviews Product reviews and ratings /api/wishlist Buyer wishlist management /api/coupons Coupon creation and validation /api/blogs Blog posts and heritage stories Seeded Demo Accounts

If you run npm run seed in backend/, the following accounts are created for local testing:

Role Email Password Admin admin@sundarbanhoney.com Admin@123 Seller ramesh@example.com Password123 Seller suresh@example.com Password123

Note: Change default passwords and secrets before deploying to production.

Current Status

Core storefront pages (Home, Marketplace, Cart with UPI QR/Razorpay payment modal, Login, Register, Buyer Dashboard, and Admin Dashboard) are implemented. Several secondary routes (/product/:id, /checkout, /payment-success, /blog, /blog/:id, /contact, /faq, and /collector/:id) currently render placeholder views while their backend APIs are available.
