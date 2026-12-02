import React, { useState, useMemo, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { 
  LogOut, 
  ShoppingBag, 
  Package, 
  User, 
  ShieldCheck, 
  Award, 
  TrendingUp, 
  TreePine, 
  DollarSign, 
  PlusCircle, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  FileText,
  AlertCircle,
  LayoutDashboard,
  Heart,
  CreditCard,
  Home,
  PanelLeftClose,
  PanelLeftOpen,
  Trash2,
  FolderPlus,
  List,
  Edit,
  X,
  Layers,
  Search,
  Image as ImageIcon,
  Save,
  RefreshCw,
  ExternalLink
} from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { logout } from '../features/auth/authSlice';
import { addToCart } from '../features/cart/cartSlice';
import './Dashboards.css';

// ============================================================================
// CUSTOMER (BUYER) DASHBOARD - Modern Sidebar Layout
// ============================================================================
export const BuyerDashboardPage = () => {
  const { user } = useSelector((state) => state.auth);
  const { cartItems } = useSelector((state) => state.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    toast.success('Logged out successfully');
    navigate('/');
  };

  // Load orders from localStorage
  const orders = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('sundarban_orders') || '[]');
    } catch {
      return [];
    }
  }, []);

  const totalSpent = orders.reduce((acc, o) => acc + (o.totalRaw || 0), 0);
  const displayName = user?.name || 'Customer';
  const initials = displayName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  // Load wishlist from localStorage
  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('sundarban_wishlist') || '[]');
    } catch {
      return [];
    }
  });

  const handleRemoveFromWishlist = (id, name) => {
    const updated = wishlist.filter(item => item.id !== id);
    setWishlist(updated);
    localStorage.setItem('sundarban_wishlist', JSON.stringify(updated));
    toast.success(`Removed ${name} from Wishlist`);
  };

  const handleAddToCartFromWishlist = (product) => {
    dispatch(addToCart({ 
      id: product.id, 
      name: product.name, 
      price: product.price, 
      image: product.image, 
      qty: 1 
    }));
    toast.success(
      (t) => (
        <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span>Added <strong>{product.name}</strong> to Cart!</span>
          <button 
            onClick={() => { toast.dismiss(t.id); navigate('/cart'); }}
            style={{ 
              background: '#D4AF37', 
              color: '#0b0c10', 
              border: 'none', 
              borderRadius: '4px', 
              padding: '3px 8px', 
              fontSize: '12px', 
              fontWeight: '700', 
              cursor: 'pointer' 
            }}
          >
            View Cart →
          </button>
        </span>
      ),
      { duration: 4000 }
    );
  };

  const sidebarItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'orders', icon: Package, label: 'My Orders' },
    { id: 'wishlist', icon: Heart, label: 'Wishlist', badge: wishlist.length > 0 ? wishlist.length : undefined },
    { id: 'cart', icon: ShoppingBag, label: 'My Cart', badge: cartItems.length > 0 ? cartItems.length : undefined, isLink: true, path: '/cart' },
    { id: 'profile', icon: User, label: 'Profile' },
  ];

  return (
    <div className="modern-dashboard">
      {/* Sidebar */}
      <aside className={`dash-sidebar ${isSidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-brand">
          <div className="sidebar-brand-left">
            <span className="sidebar-brand-icon">🍯</span>
            {!isSidebarCollapsed && <span className="sidebar-brand-text">Sundarban</span>}
          </div>
          <button
            className="sidebar-toggle-btn"
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            title={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            type="button"
          >
            {isSidebarCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>
        </div>

        <nav className="sidebar-nav">
          {sidebarItems.map(item => item.isLink ? (
            <Link
              key={item.id}
              to={item.path}
              className="sidebar-nav-item"
              title={isSidebarCollapsed ? item.label : undefined}
            >
              <item.icon size={20} />
              {!isSidebarCollapsed && (
                <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="sidebar-badge">{item.badge}</span>
                  )}
                </span>
              )}
            </Link>
          ) : (
            <button
              key={item.id}
              className={`sidebar-nav-item ${activeSection === item.id ? 'active' : ''}`}
              onClick={() => setActiveSection(item.id)}
              title={isSidebarCollapsed ? item.label : undefined}
            >
              <item.icon size={20} />
              {!isSidebarCollapsed && (
                <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="sidebar-badge">{item.badge}</span>
                  )}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <Link to="/products" className="sidebar-nav-item sidebar-shop-link" title={isSidebarCollapsed ? "Shop Honey" : undefined}>
            <ShoppingBag size={20} />
            {!isSidebarCollapsed && <span>Shop Honey</span>}
          </Link>
          <button onClick={handleLogout} className="sidebar-nav-item sidebar-logout" title={isSidebarCollapsed ? "Logout" : undefined}>
            <LogOut size={20} />
            {!isSidebarCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content with automatic width adjustment */}
      <main className={`dash-main ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        {/* Dashboard Overview */}
        {activeSection === 'dashboard' && (
          <div className="dash-content">
            <div className="dash-welcome-card">
              <div>
                <h1 className="dash-welcome-title">Welcome back, {displayName.split(' ')[0]}! 👋</h1>
                <p className="dash-welcome-sub">Here's what's happening with your honey orders.</p>
              </div>
            </div>

            {/* Stats Cards Row */}
            <div className="modern-stats-grid">
              <div className="modern-stat-card">
                <div className="modern-stat-icon" style={{background: '#eef5ff'}}>
                  <Package size={22} color="#3395FF" />
                </div>
                <div className="modern-stat-info">
                  <div className="modern-stat-value">{orders.length}</div>
                  <div className="modern-stat-label">Total Orders</div>
                </div>
              </div>

              <div className="modern-stat-card">
                <div className="modern-stat-icon" style={{background: '#f0fdf4'}}>
                  <DollarSign size={22} color="#2E7D32" />
                </div>
                <div className="modern-stat-info">
                  <div className="modern-stat-value">₹{totalSpent.toLocaleString('en-IN')}</div>
                  <div className="modern-stat-label">Total Spent</div>
                </div>
              </div>

              <div className="modern-stat-card">
                <div className="modern-stat-icon" style={{background: '#fef9ee'}}>
                  <Award size={22} color="#C89B3C" />
                </div>
                <div className="modern-stat-info">
                  <div className="modern-stat-value">{orders.length * 150} Pts</div>
                  <div className="modern-stat-label">Rewards Points</div>
                </div>
              </div>

              <div className="modern-stat-card">
                <div className="modern-stat-icon" style={{background: '#fef2f2'}}>
                  <ShieldCheck size={22} color="#dc2626" />
                </div>
                <div className="modern-stat-info">
                  <div className="modern-stat-value">100%</div>
                  <div className="modern-stat-label">Verified Sourcing</div>
                </div>
              </div>
            </div>

            {/* Recent Orders */}
            <div className="modern-panel">
              <div className="modern-panel-header">
                <h3>Recent Orders</h3>
                <button className="panel-view-all" onClick={() => setActiveSection('orders')}>View All</button>
              </div>
              {orders.length === 0 ? (
                <div className="empty-state">
                  <ShoppingBag size={40} />
                  <p>No orders yet. Start shopping to see your orders here!</p>
                  <Link to="/products" className="btn btn-primary btn-sm">Browse Products</Link>
                </div>
              ) : (
                <div className="modern-orders-list">
                  {orders.slice(0, 3).map((order, idx) => (
                    <div key={idx} className="modern-order-row">
                      <div className="order-row-left">
                        <div className="order-row-icon">
                          <Package size={20} />
                        </div>
                        <div>
                          <div className="order-row-id">Order #{order.id}</div>
                          <div className="order-row-items">{order.items}</div>
                        </div>
                      </div>
                      <div className="order-row-middle">
                        <span className="order-row-date">{order.date}</span>
                      </div>
                      <div className="order-row-right">
                        <span className={`modern-status-badge ${order.statusClass}`}>{order.status}</span>
                        <span className="order-row-total">{order.total}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* My Orders Tab */}
        {activeSection === 'orders' && (
          <div className="dash-content">
            <h2 className="content-page-title">My Orders</h2>
            {orders.length === 0 ? (
              <div className="modern-panel">
                <div className="empty-state">
                  <Package size={48} />
                  <h3>No orders yet</h3>
                  <p>Your order history will appear here after you make a purchase.</p>
                  <Link to="/products" className="btn btn-primary">Start Shopping</Link>
                </div>
              </div>
            ) : (
              <div className="modern-panel">
                <div className="modern-orders-list">
                  {orders.map((order, idx) => (
                    <div key={idx} className="modern-order-row">
                      <div className="order-row-left">
                        <div className="order-row-icon">
                          <Package size={20} />
                        </div>
                        <div>
                          <div className="order-row-id">Order #{order.id}</div>
                          <div className="order-row-items">{order.items}</div>
                          <div className="order-row-delivery">
                            <Clock size={13} /> {order.deliveryEstimate}
                          </div>
                        </div>
                      </div>
                      <div className="order-row-middle">
                        <span className="order-row-date">{order.date}</span>
                        <span className="order-row-payment">
                          <CreditCard size={13} /> {order.paymentMethod}
                        </span>
                      </div>
                      <div className="order-row-right">
                        <span className={`modern-status-badge ${order.statusClass}`}>{order.status}</span>
                        <span className="order-row-total">{order.total}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Wishlist Tab */}
        {activeSection === 'wishlist' && (
          <div className="dash-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
              <h2 className="content-page-title" style={{ margin: 0 }}>My Wishlist ({wishlist.length})</h2>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <Link to="/cart" className="btn btn-primary btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}>
                  <ShoppingBag size={15} /> My Cart {cartItems.length > 0 && `(${cartItems.length})`}
                </Link>
                <Link to="/products" className="btn btn-outline btn-sm" style={{ borderColor: 'rgba(212, 175, 55, 0.4)', color: '#F5D061', fontSize: '0.85rem' }}>
                  Explore Products
                </Link>
              </div>
            </div>

            {wishlist.length === 0 ? (
              <div className="modern-panel">
                <div className="empty-state">
                  <Heart size={48} />
                  <h3>Your wishlist is empty</h3>
                  <p>Browse our wild honey collection and click the heart icon to save products here.</p>
                  <Link to="/products" className="btn btn-primary">Browse Products</Link>
                </div>
              </div>
            ) : (
              <div className="modern-panel">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
                  {wishlist.map((item) => {
                    const inCart = cartItems.find((c) => c.id === item.id);
                    return (
                      <div 
                        key={item.id} 
                        style={{
                          background: '#181926',
                          border: '1px solid rgba(212, 175, 55, 0.22)',
                          borderRadius: '14px',
                          overflow: 'hidden',
                          display: 'flex',
                          flexDirection: 'column',
                          transition: 'transform 0.2s ease, border-color 0.2s ease',
                          boxShadow: '0 6px 20px rgba(0, 0, 0, 0.35)'
                        }}
                      >
                        <div style={{ position: 'relative', height: '170px', overflow: 'hidden' }}>
                          <img 
                            src={item.image || '/assets/images/about-1.jpg'} 
                            alt={item.name} 
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                          />
                          <button
                            onClick={() => handleRemoveFromWishlist(item.id, item.name)}
                            style={{
                              position: 'absolute',
                              top: '10px',
                              right: '10px',
                              background: 'rgba(11, 12, 16, 0.8)',
                              border: '1px solid rgba(239, 68, 68, 0.4)',
                              borderRadius: '50%',
                              width: '32px',
                              height: '32px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              color: '#ef4444'
                            }}
                            title="Remove from Wishlist"
                          >
                            <Trash2 size={16} />
                          </button>
                          {item.category && (
                            <span style={{
                              position: 'absolute',
                              bottom: '10px',
                              left: '10px',
                              background: 'rgba(11, 12, 16, 0.85)',
                              color: '#F5D061',
                              fontSize: '0.72rem',
                              fontWeight: '700',
                              padding: '3px 10px',
                              borderRadius: '999px',
                              border: '1px solid rgba(212, 175, 55, 0.3)'
                            }}>
                              {item.category}
                            </span>
                          )}
                        </div>
                        <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                          <h4 style={{ fontSize: '1.05rem', fontWeight: '700', color: '#ffffff', marginBottom: '0.4rem', lineHeight: '1.3' }}>
                            {item.name}
                          </h4>
                          {item.mouyal && (
                            <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: '0 0 1rem 0' }}>
                              Harvested by {item.mouyal}
                            </p>
                          )}
                          <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.75rem', borderTop: '1px solid rgba(255, 255, 255, 0.08)', flexWrap: 'wrap', gap: '0.5rem' }}>
                            <span style={{ fontSize: '1.35rem', fontWeight: '800', color: '#FCE282' }}>
                              ₹{item.price}
                            </span>
                            <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                              {inCart ? (
                                <>
                                  <button
                                    onClick={() => handleAddToCartFromWishlist(item)}
                                    className="btn btn-outline btn-sm"
                                    style={{ 
                                      padding: '0.45rem 0.75rem', 
                                      fontSize: '0.78rem',
                                      borderColor: 'rgba(212, 175, 55, 0.4)',
                                      color: '#F5D061'
                                    }}
                                    title="Add another one to cart"
                                  >
                                    + More ({inCart.qty})
                                  </button>
                                  <Link
                                    to="/cart"
                                    className="btn btn-primary btn-sm"
                                    style={{ 
                                      padding: '0.45rem 0.85rem', 
                                      fontSize: '0.8rem',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '0.3rem'
                                    }}
                                  >
                                    <ShoppingBag size={13} /> Cart →
                                  </Link>
                                </>
                              ) : (
                                <button
                                  onClick={() => handleAddToCartFromWishlist(item)}
                                  className="btn btn-primary btn-sm"
                                  style={{ 
                                    padding: '0.55rem 1rem', 
                                    fontSize: '0.85rem',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '0.4rem'
                                  }}
                                >
                                  <ShoppingBag size={14} /> Add to Cart
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Profile Tab */}
        {activeSection === 'profile' && (
          <div className="dash-content">
            <h2 className="content-page-title">My Profile</h2>
            <div className="modern-panel">
              <div className="modern-profile-card">
                <div className="profile-avatar-large">{initials}</div>
                <div className="profile-details-grid">
                  <div className="profile-detail">
                    <label>Full Name</label>
                    <div className="profile-value">{user?.name || 'Customer'}</div>
                  </div>
                  <div className="profile-detail">
                    <label>Email Address</label>
                    <div className="profile-value">{user?.email || 'customer@example.com'}</div>
                  </div>
                  <div className="profile-detail">
                    <label>Account Role</label>
                    <div className="profile-value profile-role-badge">Verified Customer</div>
                  </div>
                  <div className="profile-detail">
                    <label>Member Since</label>
                    <div className="profile-value">{new Date().toLocaleDateString('en-IN', {month: 'long', year: 'numeric'})}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

// ============================================================================
// ADMIN DASHBOARD (MERN84 Category, Product & Order Management Suite)
// ============================================================================
export { AdminDashboardPage } from './AdminDashboardPage';
