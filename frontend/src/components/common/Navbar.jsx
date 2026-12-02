import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { ShoppingBag, Menu, X, User, LogOut, LayoutDashboard, ChevronDown, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { logout } from '../../features/auth/authSlice';
import './Navbar.css';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const dropdownRef = useRef(null);
  
  const { cartItems } = useSelector((state) => state.cart);
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const isHomePage = location.pathname === '/';
  const isSolid = !isHomePage || isScrolled;

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40) {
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
    setIsUserDropdownOpen(false);
  }, [location]);

  // Click outside listener for user dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    setIsUserDropdownOpen(false);
    setIsMobileMenuOpen(false);
    toast.success('Logged out successfully');
    navigate('/');
  };

  const getDashboardPath = (role) => {
    if (role === 'admin') return '/dashboard/admin';
    return '/dashboard/buyer';
  };

  const getRoleLabel = (role) => {
    if (role === 'admin') return 'Admin';
    return 'Customer';
  };

  const navLinks = isAuthenticated
    ? []
    : [
        { name: 'Home', path: '/' },
        { name: 'About', path: '/about' },
        { name: 'Marketplace', path: '/marketplace' },
        { name: 'Products', path: '/products' },
        { name: 'Blog', path: '/blog' },
        { name: 'Contact', path: '/contact' },
      ];

  return (
    <nav className={`navbar ${isSolid ? 'navbar-solid' : 'navbar-transparent'}`}>
      <div className="container navbar-container">
        {/* Brand Logo */}
        <Link to="/" className="navbar-logo">
          <svg className="logo-icon" width="26" height="26" viewBox="0 0 60 103.92" xmlns="http://www.w3.org/2000/svg">
            <path d="M30 0l30 17.32v34.64L30 69.28 0 51.96V17.32L30 0z" fill="currentColor"/>
          </svg>
          <span className="logo-text">SUNDARBAN HONEY</span>
        </Link>
        
        {/* Desktop Navigation Links */}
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
        
        {/* Actions (Cart, User, Logout, Menu) */}
        <div className="navbar-actions">
          {/* Cart Icon: Only activated and visible after login as Customer */}
          {isAuthenticated && (user?.role === 'buyer' || user?.role === 'customer' || !user?.role) && (
            <Link to="/cart" className="cart-icon-wrapper" aria-label="Shopping Cart">
              <ShoppingBag size={22} />
              {cartItems.length > 0 && (
                <span className="cart-badge">{cartItems.length}</span>
              )}
            </Link>
          )}
          
          {/* Desktop User Menu */}
          <div className="desktop-only" ref={dropdownRef}>
            {isAuthenticated ? (
              <div className="user-menu-wrapper">
                {/* User Dropdown Trigger */}
                <button 
                  className={`user-profile-btn ${isUserDropdownOpen ? 'active' : ''}`}
                  onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                  aria-expanded={isUserDropdownOpen}
                >
                  <div className="user-avatar-badge">
                    <User size={16} />
                  </div>
                  <span className="user-name">{user?.name?.split(' ')[0] || 'Account'}</span>
                  <span className={`user-role-pill role-${user?.role || 'buyer'}`}>
                    {getRoleLabel(user?.role)}
                  </span>
                  <ChevronDown size={14} className={`chevron-icon ${isUserDropdownOpen ? 'rotated' : ''}`} />
                </button>

                {/* Dropdown Menu */}
                <AnimatePresence>
                  {isUserDropdownOpen && (
                    <motion.div 
                      className="user-dropdown-menu"
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="dropdown-user-header">
                        <div className="dropdown-avatar">
                          <User size={22} />
                        </div>
                        <div className="dropdown-user-details">
                          <div className="dropdown-name">{user?.name || 'User'}</div>
                          <div className="dropdown-email">{user?.email || 'Logged In'}</div>
                          <div className="dropdown-badge-row">
                            <span className={`dropdown-role-tag tag-${user?.role || 'buyer'}`}>
                              <Shield size={12} />
                              {getRoleLabel(user?.role)} Account
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="dropdown-divider"></div>

                      <div className="dropdown-links">
                        <Link 
                          to={getDashboardPath(user?.role)} 
                          className="dropdown-item highlighted-item"
                          onClick={() => setIsUserDropdownOpen(false)}
                        >
                          <LayoutDashboard size={18} className="item-icon" />
                          <span>{getRoleLabel(user?.role)} Dashboard</span>
                        </Link>

                        <Link 
                          to="/marketplace" 
                          className="dropdown-item"
                          onClick={() => setIsUserDropdownOpen(false)}
                        >
                          <ShoppingBag size={18} className="item-icon" />
                          <span>Explore Honey Marketplace</span>
                        </Link>
                      </div>

                      <div className="dropdown-divider"></div>

                      <button 
                        onClick={handleLogout} 
                        className="dropdown-item dropdown-logout-item"
                      >
                        <LogOut size={18} className="item-icon" />
                        <span>Sign Out</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link to="/login" className="btn btn-outline-white nav-login-btn">
                Login
              </Link>
            )}
          </div>
          
          {/* Mobile Menu Trigger */}
          <button 
            className="mobile-menu-btn mobile-only"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle navigation menu"
          >
            {isMobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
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
              {/* User greeting if logged in */}
              {isAuthenticated && (
                <div className="mobile-user-greeting">
                  <div className="mobile-user-name">Hello, {user?.name}</div>
                  <span className={`user-role-pill role-${user?.role || 'buyer'}`}>
                    {getRoleLabel(user?.role)} Interface
                  </span>
                  <Link 
                    to={getDashboardPath(user?.role)}
                    className="btn btn-primary w-full text-center mt-3"
                  >
                    Go to Dashboard
                  </Link>
                </div>
              )}

              {navLinks.map((link) => (
                <Link 
                  key={link.name} 
                  to={link.path}
                  className={`mobile-nav-link ${location.pathname === link.path ? 'active' : ''}`}
                >
                  {link.name}
                </Link>
              ))}

              <div className="mobile-menu-auth">
                {isAuthenticated ? (
                  <button 
                    onClick={handleLogout} 
                    className="btn btn-outline mobile-logout-btn w-full"
                  >
                    <LogOut size={18} />
                    <span>Logout</span>
                  </button>
                ) : (
                  <>
                    <Link to="/login" className="btn btn-primary w-full text-center">Login</Link>
                    <Link to="/register" className="btn btn-outline w-full text-center mt-3">Register</Link>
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
