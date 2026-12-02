import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import { ShoppingBag, Star, ShieldCheck, TreePine, ArrowLeft, Check, Heart } from 'lucide-react';
import toast from 'react-hot-toast';
import { addToCart } from '../features/cart/cartSlice';

const dummyProducts = [
  { id: 1, name: "Sundarban Raw Wild Honey (500g)", price: 800, category: "Wild Honey", rating: 5, mouyal: "Ramesh Mondal (Gosaba)", image: "/assets/images/about-1.jpg" },
  { id: 2, name: "Organic Deep Mangrove Honey (500g)", price: 900, category: "Organic Honey", rating: 4.9, mouyal: "Suresh Das (Bali Island)", image: "/assets/images/about-2.jpg" },
  { id: 3, name: "Fresh Harvest Honeycomb Slice (350g)", price: 450, category: "Fresh Comb", rating: 4.8, mouyal: "Ramesh Mondal (Gosaba)", image: "/assets/images/hero-1.jpg" },
  { id: 4, name: "Natural Filtered Beeswax Block (250g)", price: 300, category: "Beeswax", rating: 4.6, mouyal: "Suresh Das (Bali Island)", image: "/assets/images/hero-2.jpg" },
  { id: 5, name: "Premium Royal Honey Gift Set", price: 2500, category: "Gift Boxes", rating: 5, mouyal: "Sundarban Cooperative", image: "/assets/images/hero-3.jpg" },
  { id: 6, name: "Sundarban Forest Khalisha Honey (1kg)", price: 1550, category: "Wild Honey", rating: 5, mouyal: "Ramesh Mondal (Gosaba)", image: "/assets/images/hero-4.jpg" }
];

export const MarketplacePage = () => {
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const isCustomer = isAuthenticated && (user?.role === 'buyer' || user?.role === 'customer' || !user?.role);

  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('sundarban_wishlist') || '[]');
    } catch {
      return [];
    }
  });

  const isWishlisted = (id) => wishlist.some(item => item.id === id);

  const toggleWishlist = (product) => {
    let updated;
    if (isWishlisted(product.id)) {
      updated = wishlist.filter(item => item.id !== product.id);
      toast.success(`Removed ${product.name} from Wishlist`);
    } else {
      updated = [...wishlist, product];
      toast.success(`Added ${product.name} to Wishlist!`);
    }
    setWishlist(updated);
    localStorage.setItem('sundarban_wishlist', JSON.stringify(updated));
  };

  const handleAdd = (p) => {
    dispatch(addToCart({ id: p.id, name: p.name, price: p.price, image: p.image, qty: 1 }));
    toast.success(`Added ${p.name} to Cart!`);
  };

  return (
    <div className="section" style={{ padding: '2.5rem 0 4.5rem', background: '#000000', minHeight: '85vh', color: '#ffffff' }}>
      <div className="container">
        <div className="section-header text-center">
          <span className="section-subtitle" style={{ color: '#A3A3A3', letterSpacing: '2px', fontWeight: '700', fontSize: '0.72rem' }}>DIRECT FROM FOREST</span>
          <h2 style={{ color: '#FFFFFF', fontSize: '1.75rem', fontWeight: '800', letterSpacing: '-0.3px' }}>
            Mouyal Honey Marketplace
          </h2>
          <div className="gold-divider" style={{ background: 'linear-gradient(90deg, transparent, #FFFFFF, transparent)', height: '1.5px', margin: '0.75rem auto 1.5rem' }}></div>
          <p style={{ maxWidth: '580px', margin: '0 auto 2rem auto', color: '#A3A3A3', fontSize: '0.85rem' }}>
            100% pure, unpasteurized wild honey harvested responsibly by local Mouyals in the UNESCO Sundarban Mangroves.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1.5rem' }}>
          {dummyProducts.map((p) => (
            <motion.div 
              key={p.id}
              whileHover={{ y: -4 }}
              style={{
                background: '#0f0f0f',
                borderRadius: '12px',
                overflow: 'hidden',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                boxShadow: '0 6px 20px rgba(0,0,0,0.6)',
                display: 'flex',
                flexDirection: 'column',
                transition: 'border-color 0.2s ease, box-shadow 0.2s ease'
              }}
            >
              <div style={{ position: 'relative', height: '180px', overflow: 'hidden' }}>
                <img src={p.image} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(35%) contrast(105%)' }} />
                <span style={{
                  position: 'absolute',
                  top: '10px',
                  left: '10px',
                  background: 'rgba(0, 0, 0, 0.85)',
                  color: '#FFFFFF',
                  fontSize: '0.68rem',
                  fontWeight: '700',
                  padding: '3px 9px',
                  borderRadius: '999px',
                  border: '1px solid rgba(255, 255, 255, 0.25)',
                  backdropFilter: 'blur(4px)'
                }}>
                  {p.category}
                </span>

                <button
                  type="button"
                  onClick={() => toggleWishlist(p)}
                  aria-label="Wishlist"
                  style={{
                    position: 'absolute',
                    top: '10px',
                    right: '10px',
                    background: 'rgba(0, 0, 0, 0.8)',
                    border: '1px solid rgba(255, 255, 255, 0.25)',
                    borderRadius: '50%',
                    width: '32px',
                    height: '32px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    backdropFilter: 'blur(4px)',
                    transition: 'all 0.2s ease',
                    zIndex: 2
                  }}
                >
                  <Heart
                    size={15}
                    fill={isWishlisted(p.id) ? '#ffffff' : 'none'}
                    color="#ffffff"
                    style={{ transition: 'all 0.2s ease' }}
                  />
                </button>
              </div>
              <div style={{ padding: '1.15rem', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#FFFFFF', marginBottom: '0.35rem', fontSize: '0.78rem' }}>
                  <Star size={13} fill="#FFFFFF" stroke="#FFFFFF" />
                  <span style={{ fontWeight: '600' }}>{p.rating} (Verified Purity)</span>
                </div>
                <h3 style={{ fontSize: '0.98rem', marginBottom: '0.35rem', lineHeight: '1.3', color: '#ffffff', fontWeight: '700' }}>{p.name}</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.76rem', color: '#737373', marginBottom: '0.95rem' }}>
                  <TreePine size={13} color="#FFFFFF" />
                  <span>Harvested by {p.mouyal}</span>
                </div>
                <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '1.2rem', fontWeight: '800', color: '#FFFFFF' }}>₹{p.price}</span>
                  {isCustomer ? (
                    <button 
                      onClick={() => handleAdd(p)}
                      className="btn"
                      style={{ 
                        padding: '0.45rem 1rem', 
                        fontSize: '0.78rem',
                        fontWeight: '700',
                        background: '#FFFFFF',
                        color: '#000000',
                        border: 'none',
                        borderRadius: '6px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        cursor: 'pointer'
                      }}
                    >
                      <ShoppingBag size={14} /> Add to Cart
                    </button>
                  ) : (
                    <Link 
                      to="/login" 
                      className="btn" 
                      style={{ 
                        padding: '0.45rem 0.95rem', 
                        fontSize: '0.76rem',
                        fontWeight: '600',
                        color: '#FFFFFF',
                        border: '1px solid rgba(255, 255, 255, 0.4)',
                        borderRadius: '6px',
                        textDecoration: 'none'
                      }}
                    >
                      Login to Buy
                    </Link>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const ProductsPage = () => <MarketplacePage />;

export const AboutPage = () => (
  <div className="section" style={{ padding: '3rem 0 5rem', background: '#000000', color: '#FFFFFF' }}>
    <div className="container" style={{ maxWidth: '800px' }}>
      <div className="section-header text-center">
        <span className="section-subtitle">OUR MISSION & HERITAGE</span>
        <h2>About Sundarban Honey Project</h2>
        <div className="gold-divider"></div>
      </div>
      <div style={{ background: '#0f0f0f', padding: '2.25rem', borderRadius: '14px', border: '1px solid rgba(255, 255, 255, 0.12)', boxShadow: '0 8px 30px rgba(0,0,0,0.6)' }}>
        <p style={{ fontSize: '0.92rem', lineHeight: '1.7', marginBottom: '1.1rem', color: '#D4D4D4' }}>
          The Sundarban Honey Project is an ethical marketplace initiative created to support the indigenous <strong>Mouyal</strong> honey harvesting communities of the Sundarban mangrove forest.
        </p>
        <p style={{ fontSize: '0.88rem', lineHeight: '1.7', marginBottom: '1.5rem', color: '#D4D4D4' }}>
          For centuries, Mouyals have navigated crocodile-infested tidal waters and tiger territories to gather rare, wild mangrove honey. Our platform eliminates exploitative middlemen, ensuring 100% fair compensation directly to harvester families, rigorous laboratory purity testing, and certified eco-friendly harvesting.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginTop: '1.75rem' }}>
          <div style={{ padding: '1.25rem', background: '#161616', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '10px', textAlign: 'center' }}>
            <ShieldCheck size={26} color="#FFFFFF" style={{ margin: '0 auto 0.5rem auto' }} />
            <h4 style={{ fontSize: '0.95rem', marginBottom: '0.2rem', color: '#FFFFFF' }}>100% Raw & Pure</h4>
            <p style={{ fontSize: '0.78rem', margin: 0, color: '#A3A3A3' }}>Unpasteurized, pesticide-free wild multi-floral nectar.</p>
          </div>
          <div style={{ padding: '1.25rem', background: '#161616', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '10px', textAlign: 'center' }}>
            <TreePine size={26} color="#FFFFFF" style={{ margin: '0 auto 0.5rem auto' }} />
            <h4 style={{ fontSize: '0.95rem', marginBottom: '0.2rem', color: '#FFFFFF' }}>Ethical Harvesting</h4>
            <p style={{ fontSize: '0.78rem', margin: 0, color: '#A3A3A3' }}>Bees and hives protected for natural regeneration.</p>
          </div>
        </div>
      </div>
    </div>
  </div>
);

export const NotFoundPage = () => (
  <div className="section" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#000000', color: '#FFFFFF' }}>
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center"
      style={{ maxWidth: '440px', padding: '1.5rem' }}
    >
      <h1 style={{ fontSize: '3.2rem', marginBottom: '0.35rem', color: '#FFFFFF' }}>404</h1>
      <h2 style={{ marginBottom: '0.75rem', fontSize: '1.35rem', color: '#FFFFFF' }}>Page Not Found</h2>
      <p style={{ color: '#A3A3A3', marginBottom: '1.5rem', fontSize: '0.85rem' }}>
        The page you are looking for might have been moved, removed, or is temporarily unavailable.
      </p>
      <Link to="/" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
        <ArrowLeft size={16} /> Return to Homepage
      </Link>
    </motion.div>
  </div>
);

// Generic simple placeholders for remaining tertiary links
const PlaceholderPage = ({ title }) => (
  <div className="section" style={{ minHeight: '55vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#000000', color: '#FFFFFF' }}>
    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="text-center">
      <h2 style={{ marginBottom: '0.75rem', fontSize: '1.5rem', color: '#FFFFFF' }}>{title}</h2>
      <p style={{ fontSize: '0.85rem', color: '#A3A3A3' }}>Content is being updated for the spring 2026 harvest season.</p>
      <Link to="/marketplace" className="btn btn-outline" style={{ marginTop: '1.25rem' }}>
        Explore Marketplace
      </Link>
    </motion.div>
  </div>
);

export const ProductDetailPage = () => <PlaceholderPage title="Product Detail" />;
export const CartPage = () => <PlaceholderPage title="Your Cart" />;
export const CheckoutPage = () => <PlaceholderPage title="Checkout" />;
export const PaymentSuccessPage = () => <PlaceholderPage title="Payment Success" />;
export const BlogPage = () => <PlaceholderPage title="Sundarban Heritage Blog" />;
export const BlogDetailPage = () => <PlaceholderPage title="Blog Story" />;
export const ContactPage = () => <PlaceholderPage title="Contact Us" />;
export const FAQPage = () => <PlaceholderPage title="Frequently Asked Questions" />;
export const CollectorProfilePage = () => <PlaceholderPage title="Mouyal Profile" />;
