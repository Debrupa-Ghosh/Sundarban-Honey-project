import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Twitter, Youtube } from 'lucide-react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-top-border"></div>
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col">
            <Link to="/" className="footer-logo">
              <svg className="logo-icon" width="24" height="24" viewBox="0 0 60 103.92" xmlns="http://www.w3.org/2000/svg">
                <path d="M30 0l30 17.32v34.64L30 69.28 0 51.96V17.32L30 0z" fill="currentColor"/>
              </svg>
              <span>SUNDARBAN HONEY</span>
            </Link>
            <p className="footer-desc">
              Premium wild honey sourced directly from the Mouyals of the Sundarbans. 
              Pure, untamed, and rich in heritage.
            </p>
            <div className="social-icons">
              <a href="#" className="social-icon"><Instagram size={20} /></a>
              <a href="#" className="social-icon"><Facebook size={20} /></a>
              <a href="#" className="social-icon"><Twitter size={20} /></a>
              <a href="#" className="social-icon"><Youtube size={20} /></a>
            </div>
          </div>
          
          <div className="footer-col">
            <h4 className="footer-title">Quick Links</h4>
            <ul className="footer-links">
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/marketplace">Marketplace</Link></li>
              <li><Link to="/products">All Products</Link></li>
              <li><Link to="/blog">Our Blog</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
            </ul>
          </div>
          
          <div className="footer-col">
            <h4 className="footer-title">Customer Service</h4>
            <ul className="footer-links">
              <li><Link to="/faq">FAQ</Link></li>
              <li><Link to="/shipping">Shipping Policy</Link></li>
              <li><Link to="/returns">Returns & Refunds</Link></li>
              <li><Link to="/privacy">Privacy Policy</Link></li>
              <li><Link to="/terms">Terms of Service</Link></li>
            </ul>
          </div>
          
          <div className="footer-col">
            <h4 className="footer-title">Newsletter</h4>
            <p className="footer-desc">Subscribe to get updates on fresh harvests and exclusive offers.</p>
            <form className="footer-form" onSubmit={(e) => e.preventDefault()}>
              <input type="email" placeholder="Your email address" className="footer-input" />
              <button type="submit" className="btn btn-primary footer-btn">Subscribe</button>
            </form>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} Sundarban Honey Project. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
