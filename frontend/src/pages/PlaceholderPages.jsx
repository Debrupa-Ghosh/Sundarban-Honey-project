import React from 'react';
import { motion } from 'framer-motion';

const PlaceholderPage = ({ title }) => (
  <div className="section" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center"
    >
      <h1 className="text-gold" style={{ marginBottom: '1rem' }}>{title}</h1>
      <p>Coming Soon</p>
    </motion.div>
  </div>
);

export const AboutPage = () => <PlaceholderPage title="About Us" />;
export const MarketplacePage = () => <PlaceholderPage title="Marketplace" />;
export const ProductsPage = () => <PlaceholderPage title="All Products" />;
export const ProductDetailPage = () => <PlaceholderPage title="Product Detail" />;
export const CartPage = () => <PlaceholderPage title="Your Cart" />;
export const CheckoutPage = () => <PlaceholderPage title="Checkout" />;
export const PaymentSuccessPage = () => <PlaceholderPage title="Payment Success" />;
export const BlogPage = () => <PlaceholderPage title="Blog" />;
export const BlogDetailPage = () => <PlaceholderPage title="Blog Detail" />;
export const ContactPage = () => <PlaceholderPage title="Contact Us" />;
export const FAQPage = () => <PlaceholderPage title="FAQ" />;
export const CollectorProfilePage = () => <PlaceholderPage title="Collector Profile" />;
export const BuyerDashboardPage = () => <PlaceholderPage title="Buyer Dashboard" />;
export const SellerDashboardPage = () => <PlaceholderPage title="Seller Dashboard" />;
export const AdminDashboardPage = () => <PlaceholderPage title="Admin Dashboard" />;
export const NotFoundPage = () => <PlaceholderPage title="404 - Not Found" />;
