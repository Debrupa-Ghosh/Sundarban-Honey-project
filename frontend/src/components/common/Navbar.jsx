import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { ShoppingBag, Menu, X, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { logout } from '../../features/auth/authSlice';
import './Navbar.css';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const location = useLocation();
  const dispatch = useDispatch();
  
  const { cartItems } = useSelector((state) => state.cart);
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Marketplace', path: '/marketplace' },
    { name: 'Products', path: '/products' },
    { name: 'Blog', path: '/blog' },
    { name: 'Contact', path: '/contact' },
  ];

  return (
    <nav className={`navbar ${isScrolled ? 'navbar-scrolled' : ''}`}>
      <div className="container navbar-container">
        <Link to="/" className="navbar-logo">
          <svg className="logo-icon" width="24" height="24" viewBox="0 0 60 103.92" xmlns="http://www.w3.org/2000/svg">
            <path d="M30 0l30 17.32v34.64L30 69.28 0 51.96V17.32L30 0z" fill="currentColor"/>
          </svg>
          <span>SUNDARBAN HONEY</span>
        </Link>
        
        <div className="navbar-links desktop-only">
          {navLinks.map((link) => (
            <Link 
              key={link.name} 
              to={link.path}
              className={`nav-link ${location.pathname === link.path ? 'active' : ''}`}
            >
              {link.name}
            </Link>
          ))}
        </div>
        
        <div className="navbar-actions">
          <Link to="/cart" className="cart-icon-wrapper">
            <ShoppingBag size={24} />
            {cartItems.length > 0 && (
              <span className="cart-badge">{cartItems.length}</span>
            )}
          </Link>
          
          <div className="desktop-only">
            {isAuthenticated ? (
              <div className="user-menu">
                <Link to="/profile" className="user-icon">
                  <User size={24} />
                  <span>{user?.name?.split(' ')[0]}</span>
                </Link>
                {/* Dropdown can go here */}
              </div>
            ) : (
              <Link to="/login" className="btn btn-outline-white nav-login-btn">
                Login
              </Link>
            )}
          </div>
          
          <button 
            className="mobile-menu-btn mobile-only"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            className="mobile-menu-overlay"
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'tween', duration: 0.3 }}
          >
            <div className="mobile-menu-content">
              {navLinks.map((link) => (
                <Link 
                  key={link.name} 
                  to={link.path}
                  className="mobile-nav-link"
                >
                  {link.name}
                </Link>
              ))}
              <div className="mobile-menu-auth">
                {isAuthenticated ? (
                  <>
                    <Link to="/profile" className="mobile-nav-link">My Profile</Link>
                    <button onClick={() => dispatch(logout())} className="btn btn-outline mobile-logout-btn">
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="btn btn-primary w-full text-center">Login</Link>
                    <Link to="/register" className="btn btn-outline w-full text-center mt-4">Register</Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
