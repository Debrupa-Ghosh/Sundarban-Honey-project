import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Toaster } from 'react-hot-toast';

// Layout
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';

// Pages
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import {
  BuyerDashboardPage,
  AdminDashboardPage
} from './pages/Dashboards';
import { CartPage } from './pages/CartPage';
import {
  AboutPage,
  MarketplacePage,
  ProductsPage,
  ProductDetailPage,
  CheckoutPage,
  PaymentSuccessPage,
  BlogPage,
  BlogDetailPage,
  ContactPage,
  FAQPage,
  CollectorProfilePage,
  NotFoundPage
} from './pages/PlaceholderPages';

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

// Smart Profile Redirection based on Role
const ProfileRedirect = () => {
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role === 'admin') return <Navigate to="/dashboard/admin" replace />;
  return <Navigate to="/dashboard/buyer" replace />;
};

// Main App Inner Content with Navbar offset for non-home pages
const AppContent = () => {
  const { pathname } = useLocation();
  const isHomePage = pathname === '/';
  const isDashboardPage = pathname.startsWith('/dashboard');

  const isAdminDashboard = pathname.startsWith('/dashboard/admin');

  return (
    <div className="app-container">
      {!isAdminDashboard && <Navbar />}
      <main className={`main-content ${!isHomePage && !isAdminDashboard ? 'has-navbar-offset' : ''}`}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/profile" element={<ProfileRedirect />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/marketplace" element={<MarketplacePage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/product/:id" element={<ProductDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/payment-success" element={<PaymentSuccessPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:id" element={<BlogDetailPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/faq" element={<FAQPage />} />
          <Route path="/collector/:id" element={<CollectorProfilePage />} />
          <Route path="/dashboard/buyer" element={<BuyerDashboardPage />} />
          <Route path="/dashboard/admin" element={<AdminDashboardPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      {!isDashboardPage && <Footer />}
    </div>
  );
};

function App() {
  return (
    <Router>
      <ScrollToTop />
      <AppContent />
      <Toaster position="top-center" toastOptions={{ duration: 3000 }} />
    </Router>
  );
}

export default App;
