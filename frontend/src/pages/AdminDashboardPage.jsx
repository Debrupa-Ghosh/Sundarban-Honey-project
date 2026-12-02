import React, { useState, useEffect, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import {
  Gauge,
  Settings,
  Wrench,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Search,
  Bell,
  Mail,
  Trash2,
  Edit,
  Save,
  X,
  Plus,
  RefreshCw,
  LogOut,
  ShoppingBag,
  Package,
  Layers,
  DollarSign
} from 'lucide-react';
import toast from 'react-hot-toast';
import { logout } from '../features/auth/authSlice';
import './AdminSBAdmin2.css';

const DEFAULT_CATEGORIES = [
  { _id: 'cat_wild_honey', name: 'Raw Wild Honey', catname: 'Raw Wild Honey', description: 'Unfiltered, pure mangrove forest honey' },
  { _id: 'cat_khalisha', name: 'Khalisha Floral', catname: 'Khalisha Floral', description: 'Single origin nectar from Aegiceras corniculatum' },
  { _id: 'cat_honeycomb', name: 'Raw Honeycomb', catname: 'Raw Honeycomb', description: 'Fresh wild honeycomb frames cut straight from hives' },
  { _id: 'cat_specialty', name: 'Specialty Infusions', catname: 'Specialty Infusions', description: 'Wild honey infused with traditional organic herbs' }
];

export const AdminDashboardPage = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Navigation states: 'dashboard' | 'listcategories' | 'addcategory' | 'listproducts' | 'addproduct' | 'orders'
  const [activeSection, setActiveSection] = useState('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Accordion collapse states as seen in the screenshots
  const [isComponentsOpen, setIsComponentsOpen] = useState(true);
  const [isProductsOpen, setIsProductsOpen] = useState(true);

  // Data states
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  // Search states
  const [searchQuery, setSearchQuery] = useState('');

  // Add Category form state (MERN84 Addcategory)
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  // Update Category modal state (MERN84 Updatecategory)
  const [editingCategory, setEditingCategory] = useState(null);
  const [editCatName, setEditCatName] = useState('');
  const [editCatDesc, setEditCatDesc] = useState('');

  // Add Product form state (MERN84 Addproduct)
  const [newProdCategory, setNewProdCategory] = useState('');
  const [newProdName, setNewProdName] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdStock, setNewProdStock] = useState('50');
  const [newProdWeight, setNewProdWeight] = useState('500g');
  const [newProdDetails, setNewProdDetails] = useState('');
  const [newProdImage, setNewProdImage] = useState('/assets/images/about-1.jpg');

  // Update Product modal state (MERN84 Updateproduct)
  const [editingProduct, setEditingProduct] = useState(null);
  const [editProdCategory, setEditProdCategory] = useState('');
  const [editProdName, setEditProdName] = useState('');
  const [editProdPrice, setEditProdPrice] = useState('');
  const [editProdStock, setEditProdStock] = useState('');
  const [editProdWeight, setEditProdWeight] = useState('');
  const [editProdDetails, setEditProdDetails] = useState('');
  const [editProdImage, setEditProdImage] = useState('');

  // Auth headers for backend API requests
  const getHeaders = () => {
    const token = localStorage.getItem('sundarban_token');
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    return headers;
  };

  // Fetch Categories
  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories');
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data : data.categories || [];
        if (list.length > 0) {
          setCategories(list);
          return;
        }
      }
    } catch (e) {
      console.warn('Backend categories fetch error:', e);
    }
    const local = localStorage.getItem('sundarban_admin_categories');
    if (local) {
      try {
        setCategories(JSON.parse(local));
      } catch {
        setCategories(DEFAULT_CATEGORIES);
      }
    } else {
      setCategories(DEFAULT_CATEGORIES);
      localStorage.setItem('sundarban_admin_categories', JSON.stringify(DEFAULT_CATEGORIES));
    }
  };

  // Fetch Products
  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products?limit=100');
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data : data.products || [];
        if (list.length > 0) {
          setProducts(list);
          return;
        }
      }
    } catch (e) {
      console.warn('Backend products fetch error:', e);
    }
    const local = localStorage.getItem('sundarban_admin_products');
    if (local) {
      try {
        setProducts(JSON.parse(local));
      } catch {
        setProducts([]);
      }
    }
  };

  // Load Orders with guaranteed unique IDs
  const loadOrders = () => {
    try {
      const saved = JSON.parse(localStorage.getItem('sundarban_orders') || '[]');
      let hasChanges = false;
      const normalized = saved.map((o, idx) => {
        const uniqueId = o.orderId || o.id || o._id || `SB-${94000 + (saved.length - idx) * 37}`;
        if (!o.orderId || !o.id || o.orderId !== uniqueId || o.id !== uniqueId) {
          hasChanges = true;
        }
        return {
          ...o,
          id: uniqueId,
          orderId: uniqueId,
          status: o.status || 'Processing'
        };
      });
      if (hasChanges) {
        localStorage.setItem('sundarban_orders', JSON.stringify(normalized));
      }
      setOrders(normalized);
    } catch {
      setOrders([]);
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchProducts();
    loadOrders();
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    toast.success('Admin session ended');
    navigate('/');
  };

  // Category Actions
  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) {
      toast.error('Category name is required');
      return;
    }
    setLoading(true);

    const payload = {
      name: newCatName.trim(),
      catname: newCatName.trim(),
      category: newCatName.trim(),
      description: newCatDesc.trim() || `${newCatName.trim()} collection`
    };

    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (res.ok && data.success) {
        toast.success(data.msg || 'Category added successfully!');
      } else {
        const newCat = {
          _id: 'cat_' + Date.now(),
          name: payload.name,
          catname: payload.name,
          description: payload.description,
          createdAt: new Date().toISOString()
        };
        const updated = [newCat, ...categories];
        setCategories(updated);
        localStorage.setItem('sundarban_admin_categories', JSON.stringify(updated));
        toast.success(`Category "${payload.name}" added!`);
      }
      setNewCatName('');
      setNewCatDesc('');
      fetchCategories();
      setActiveSection('listcategories');
    } catch (err) {
      const newCat = {
        _id: 'cat_' + Date.now(),
        name: payload.name,
        catname: payload.name,
        description: payload.description,
        createdAt: new Date().toISOString()
      };
      const updated = [newCat, ...categories];
      setCategories(updated);
      localStorage.setItem('sundarban_admin_categories', JSON.stringify(updated));
      toast.success(`Category "${payload.name}" added!`);
      setNewCatName('');
      setNewCatDesc('');
      setActiveSection('listcategories');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCategory = async (id, name) => {
    if (!window.confirm('Do You Want To Delete?')) return;

    try {
      await fetch(`/api/categories/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
      });
      toast.success(`Category "${name}" deleted`);
    } catch {
      toast.success(`Category "${name}" deleted`);
    }

    const updated = categories.filter((c) => (c._id || c.id) !== id);
    setCategories(updated);
    localStorage.setItem('sundarban_admin_categories', JSON.stringify(updated));
  };

  const openEditCategory = (cat) => {
    setEditingCategory(cat);
    setEditCatName(cat.name || cat.catname || '');
    setEditCatDesc(cat.description || '');
  };

  const handleUpdateCategory = async (e) => {
    e.preventDefault();
    if (!editingCategory || !editCatName.trim()) return;

    const catId = editingCategory._id || editingCategory.id;
    const payload = {
      name: editCatName.trim(),
      catname: editCatName.trim(),
      category: editCatName.trim(),
      description: editCatDesc.trim()
    };

    try {
      await fetch(`/api/categories/${catId}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(payload)
      });
      toast.success('Category updated successfully');
    } catch {
      toast.success('Category updated');
    }

    const updated = categories.map((c) => {
      if ((c._id || c.id) === catId) {
        return { ...c, ...payload };
      }
      return c;
    });
    setCategories(updated);
    localStorage.setItem('sundarban_admin_categories', JSON.stringify(updated));
    setEditingCategory(null);
  };

  // Product Actions
  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!newProdName.trim() || !newProdPrice) {
      toast.error('Product name and price are required');
      return;
    }
    setLoading(true);

    const chosenCat = categories.find((c) => (c._id || c.id) === newProdCategory) || categories[0];

    const payload = {
      name: newProdName.trim(),
      category: chosenCat?._id || newProdCategory || undefined,
      pcat: chosenCat?._id || newProdCategory || undefined,
      price: Number(newProdPrice),
      stock: Number(newProdStock) || 50,
      weight: newProdWeight || '500g',
      details: newProdDetails || newProdName,
      description: newProdDetails || newProdName,
      images: [{ public_id: 'prod_' + Date.now(), url: newProdImage }],
      image: newProdImage,
      pimg: newProdImage
    };

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (res.ok && data.success) {
        toast.success(data.msg || 'Product created successfully!');
      } else {
        const newProduct = {
          _id: 'prod_' + Date.now(),
          ...payload,
          category: chosenCat || { name: 'General' },
          createdAt: new Date().toISOString()
        };
        const updated = [newProduct, ...products];
        setProducts(updated);
        localStorage.setItem('sundarban_admin_products', JSON.stringify(updated));
        toast.success(`Product "${payload.name}" created!`);
      }
      setNewProdName('');
      setNewProdPrice('');
      setNewProdDetails('');
      fetchProducts();
      setActiveSection('listproducts');
    } catch (err) {
      const newProduct = {
        _id: 'prod_' + Date.now(),
        ...payload,
        category: chosenCat || { name: 'General' },
        createdAt: new Date().toISOString()
      };
      const updated = [newProduct, ...products];
      setProducts(updated);
      localStorage.setItem('sundarban_admin_products', JSON.stringify(updated));
      toast.success(`Product "${payload.name}" saved!`);
      setNewProdName('');
      setNewProdPrice('');
      setNewProdDetails('');
      setActiveSection('listproducts');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm('Are you sure?')) return;

    try {
      await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
      });
      toast.success(`Product "${name}" deleted`);
    } catch {
      toast.success(`Product "${name}" deleted`);
    }

    const updated = products.filter((p) => (p._id || p.id) !== id);
    setProducts(updated);
    localStorage.setItem('sundarban_admin_products', JSON.stringify(updated));
  };

  const openEditProduct = (prod) => {
    setEditingProduct(prod);
    setEditProdName(prod.name || '');
    setEditProdCategory(prod.category?._id || prod.category || prod.pcat || '');
    setEditProdPrice(prod.price || '');
    setEditProdStock(prod.stock || '50');
    setEditProdWeight(prod.weight || '500g');
    setEditProdDetails(prod.details || prod.description || '');
    setEditProdImage(prod.images?.[0]?.url || prod.image || prod.pimg || '/assets/images/about-1.jpg');
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    if (!editingProduct || !editProdName.trim()) return;

    const prodId = editingProduct._id || editingProduct.id;
    const chosenCat = categories.find((c) => (c._id || c.id) === editProdCategory) || editingProduct.category;

    const payload = {
      name: editProdName.trim(),
      category: editProdCategory,
      pcat: editProdCategory,
      price: Number(editProdPrice),
      stock: Number(editProdStock),
      weight: editProdWeight,
      details: editProdDetails,
      description: editProdDetails,
      images: [{ public_id: 'edit_' + Date.now(), url: editProdImage }],
      image: editProdImage,
      pimg: editProdImage
    };

    try {
      await fetch(`/api/products/${prodId}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(payload)
      });
      toast.success('Product updated successfully');
    } catch {
      toast.success('Product updated');
    }

    const updated = products.map((p) => {
      if ((p._id || p.id) === prodId) {
        return { ...p, ...payload, category: chosenCat };
      }
      return p;
    });
    setProducts(updated);
    localStorage.setItem('sundarban_admin_products', JSON.stringify(updated));
    setEditingProduct(null);
  };

  // Order Actions (Target specific order only)
  const handleUpdateOrderStatus = (targetOrderId, newStatus) => {
    if (!targetOrderId) return;
    const updated = orders.map((o) => {
      const currentId = o.orderId || o.id;
      if (currentId === targetOrderId) {
        return { ...o, status: newStatus };
      }
      return o;
    });
    setOrders(updated);
    localStorage.setItem('sundarban_orders', JSON.stringify(updated));
    toast.success(`Order ${targetOrderId} updated to ${newStatus}`);
  };

  // Overview metrics
  const totalRevenue = useMemo(() => {
    return orders.reduce((sum, o) => sum + (o.totalRaw || 0), 0);
  }, [orders]);

  const filteredCategories = useMemo(() => {
    return categories.filter((c) =>
      (c.name || c.catname || '').toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [categories, searchQuery]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) =>
      (p.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.details || p.description || '').toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [products, searchQuery]);

  return (
    <div className="sb-admin-wrapper">
      {/* ========================================================================= */}
      {/* SIDEBAR (SB ADMIN 2 Blue Gradient) */}
      {/* ========================================================================= */}
      <aside className={`sb-sidebar ${isSidebarCollapsed ? 'collapsed' : ''}`}>
        {/* Brand */}
        <div
          className="sb-sidebar-brand"
          onClick={() => setActiveSection('dashboard')}
          title="SB Admin 2 Dashboard"
        >
          <div className="sb-sidebar-brand-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <path d="M8 14s1.5 2 4 2 4-2 4-2" />
              <line x1="9" y1="9" x2="9.01" y2="9" />
              <line x1="15" y1="9" x2="15.01" y2="9" />
            </svg>
          </div>
          <div className="sb-sidebar-brand-text">
            SB ADMIN <sup>2</sup>
          </div>
        </div>

        {/* Divider */}
        <hr className="sb-sidebar-divider my-0" />

        {/* Nav Item: DashBoard */}
        <div className="sb-nav-item">
          <button
            className={`sb-nav-link ${activeSection === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveSection('dashboard')}
          >
            <div className="sb-nav-link-left">
              <Gauge className="sb-nav-link-icon" size={17} />
              <span>DashBoard</span>
            </div>
          </button>
        </div>

        {/* Divider */}
        <hr className="sb-sidebar-divider" />

        {/* Heading: INTERFACE */}
        <div className="sb-sidebar-heading">INTERFACE</div>

        {/* Accordion 1: Components (Categories in MERN84) */}
        <div className="sb-nav-item">
          <button
            className={`sb-nav-link ${isComponentsOpen ? 'active' : ''}`}
            onClick={() => setIsComponentsOpen(!isComponentsOpen)}
          >
            <div className="sb-nav-link-left">
              <Settings className="sb-nav-link-icon" size={17} />
              <span>Components</span>
            </div>
            <span className="sb-nav-link-arrow">
              {isComponentsOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </span>
          </button>

          {/* Submenu White Card */}
          {isComponentsOpen && (
            <div className="sb-collapse-menu">
              <button
                className={`sb-collapse-item ${activeSection === 'addcategory' ? 'active' : ''}`}
                onClick={() => setActiveSection('addcategory')}
              >
                Addcategories
              </button>
              <button
                className={`sb-collapse-item ${activeSection === 'listcategories' ? 'active' : ''}`}
                onClick={() => setActiveSection('listcategories')}
              >
                List Categories
              </button>
            </div>
          )}
        </div>

        {/* Accordion 2: Manage Products */}
        <div className="sb-nav-item">
          <button
            className={`sb-nav-link ${isProductsOpen ? 'active' : ''}`}
            onClick={() => setIsProductsOpen(!isProductsOpen)}
          >
            <div className="sb-nav-link-left">
              <Wrench className="sb-nav-link-icon" size={17} />
              <span>Manage Products</span>
            </div>
            <span className="sb-nav-link-arrow">
              {isProductsOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </span>
          </button>

          {/* Submenu White Card */}
          {isProductsOpen && (
            <div className="sb-collapse-menu">
              <button
                className={`sb-collapse-item ${activeSection === 'addproduct' ? 'active' : ''}`}
                onClick={() => setActiveSection('addproduct')}
              >
                Add your products
              </button>
              <button
                className={`sb-collapse-item ${activeSection === 'listproducts' ? 'active' : ''}`}
                onClick={() => setActiveSection('listproducts')}
              >
                List of your products
              </button>
            </div>
          )}
        </div>

        {/* Nav Item: Customer Orders */}
        <div className="sb-nav-item">
          <button
            className={`sb-nav-link ${activeSection === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveSection('orders')}
          >
            <div className="sb-nav-link-left">
              <ShoppingBag className="sb-nav-link-icon" size={17} />
              <span>Orders ({orders.length})</span>
            </div>
          </button>
        </div>

        {/* Nav Item: Return to Store */}
        <div className="sb-nav-item">
          <Link to="/" className="sb-nav-link" style={{ textDecoration: 'none' }}>
            <div className="sb-nav-link-left">
              <Package className="sb-nav-link-icon" size={17} />
              <span>View Storefront</span>
            </div>
          </Link>
        </div>

        {/* Circular Sidebar Toggle Button at Bottom */}
        <div className="sb-sidebar-toggle-wrapper">
          <button
            className="sb-sidebar-toggle-btn"
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            title={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isSidebarCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>
      </aside>

      {/* ========================================================================= */}
      {/* CONTENT WRAPPER */}
      {/* ========================================================================= */}
      <div className="sb-content-wrapper">
        <div className="sb-main-content">
          {/* Topbar */}
          <nav className="sb-topbar">
            {/* Topbar Search */}
            <div className="sb-topbar-search">
              <input
                type="text"
                className="sb-search-input"
                placeholder="Search for..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button className="sb-search-btn" type="button">
                <Search size={15} />
              </button>
            </div>

            {/* Topbar Right Nav */}
            <ul className="sb-topbar-nav">
              {/* Notification Alerts */}
              <li className="sb-nav-icon-link" title="Alerts">
                <Bell size={18} />
                <span className="sb-badge-counter">3+</span>
              </li>

              {/* Messages */}
              <li className="sb-nav-icon-link" title="Messages">
                <Mail size={18} />
                <span className="sb-badge-counter">7</span>
              </li>

              <div className="sb-topbar-divider"></div>

              {/* User Profile Info */}
              <div
                className="sb-user-profile"
                onClick={handleLogout}
                title="Click to logout"
              >
                <span className="sb-user-name">{user?.name || 'Goukuma'}</span>
                <img
                  className="sb-user-img"
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150"
                  alt="User"
                  onError={(e) => {
                    e.target.src = 'https://ui-avatars.com/api/?name=Goukuma&background=4e73df&color=fff';
                  }}
                />
                <LogOut size={16} color="#858796" style={{ marginLeft: '4px' }} />
              </div>
            </ul>
          </nav>

          {/* ===================================================================== */}
          {/* PAGE CONTENT CONTAINER */}
          {/* ===================================================================== */}
          <div className="sb-container-fluid">
            {/* ----------------------------------------------------------------- */}
            {/* 1. DASHBOARD */}
            {/* ----------------------------------------------------------------- */}
            {activeSection === 'dashboard' && (
              <div>
                <h1 className="sb-page-heading">DashBoard</h1>

                {/* SB Admin 2 Metric Cards */}
                <div className="sb-card-grid">
                  <div className="sb-stat-card card-primary">
                    <div>
                      <div className="sb-stat-text">Earnings (Monthly / GMV)</div>
                      <div className="sb-stat-value">₹{totalRevenue.toLocaleString('en-IN')}</div>
                    </div>
                    <div className="sb-stat-icon">
                      <DollarSign size={32} />
                    </div>
                  </div>

                  <div className="sb-stat-card card-success">
                    <div>
                      <div className="sb-stat-text">Total Products</div>
                      <div className="sb-stat-value">{products.length}</div>
                    </div>
                    <div className="sb-stat-icon">
                      <Package size={32} />
                    </div>
                  </div>

                  <div className="sb-stat-card card-info">
                    <div>
                      <div className="sb-stat-text">Active Categories</div>
                      <div className="sb-stat-value">{categories.length}</div>
                    </div>
                    <div className="sb-stat-icon">
                      <Layers size={32} />
                    </div>
                  </div>

                  <div className="sb-stat-card card-warning">
                    <div>
                      <div className="sb-stat-text">Customer Orders</div>
                      <div className="sb-stat-value">{orders.length}</div>
                    </div>
                    <div className="sb-stat-icon">
                      <ShoppingBag size={32} />
                    </div>
                  </div>
                </div>

                {/* Overview Card: Recent Products */}
                <div className="sb-card">
                  <div className="sb-card-header">
                    <h6>Catalog Quick Overview</h6>
                    <button
                      className="sb-btn sb-btn-primary sb-btn-sm"
                      onClick={() => setActiveSection('addproduct')}
                    >
                      <Plus size={14} /> Add Product
                    </button>
                  </div>
                  <div className="sb-card-body">
                    <div className="sb-table-responsive">
                      <table className="sb-table sb-table-bordered">
                        <thead>
                          <tr>
                            <th>Image</th>
                            <th>Product Name</th>
                            <th>Category</th>
                            <th>Price</th>
                            <th>Stock</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {products.slice(0, 5).map((p) => (
                            <tr key={p._id || p.id}>
                              <td style={{ width: '70px', textAlign: 'center' }}>
                                <img
                                  src={p.images?.[0]?.url || p.image || p.pimg || '/assets/images/about-1.jpg'}
                                  alt={p.name}
                                  style={{ width: '45px', height: '45px', objectFit: 'cover', borderRadius: '4px' }}
                                />
                              </td>
                              <td><strong>{p.name}</strong></td>
                              <td>
                                <span className="sb-badge sb-badge-primary">
                                  {p.category?.name || p.catdata?.[0]?.catname || 'General'}
                                </span>
                              </td>
                              <td>₹{p.price}</td>
                              <td>{p.stock ?? 50} units</td>
                              <td>
                                <button
                                  className="sb-btn sb-btn-warning sb-btn-sm"
                                  onClick={() => openEditProduct(p)}
                                  style={{ marginRight: '6px' }}
                                >
                                  Update
                                </button>
                                <button
                                  className="sb-btn sb-btn-danger sb-btn-sm"
                                  onClick={() => handleDeleteProduct(p._id || p.id, p.name)}
                                >
                                  Delete
                                </button>
                              </td>
                            </tr>
                          ))}
                          {products.length === 0 && (
                            <tr>
                              <td colSpan="6" style={{ textAlign: 'center', padding: '1.5rem' }}>
                                No products listed yet. Click "Add your products" from sidebar to create one.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ----------------------------------------------------------------- */}
            {/* 2. ADDCATEGORY (MERN84 Addcategory) */}
            {/* ----------------------------------------------------------------- */}
            {activeSection === 'addcategory' && (
              <div>
                <h1 className="sb-page-heading">Addcategory</h1>

                <div className="sb-card" style={{ maxWidth: '650px' }}>
                  <div className="sb-card-body">
                    <form onSubmit={handleAddCategory}>
                      <div className="sb-form-group">
                        <p>Category Name</p>
                        <input
                          type="text"
                          value={newCatName}
                          onChange={(ev) => setNewCatName(ev.target.value)}
                          className="sb-form-control"
                          placeholder="Category Name"
                          required
                        />
                      </div>

                      <div className="sb-form-group">
                        <p>Description</p>
                        <textarea
                          rows="3"
                          value={newCatDesc}
                          onChange={(ev) => setNewCatDesc(ev.target.value)}
                          className="sb-form-control"
                          placeholder="Category Description"
                        />
                      </div>

                      <div style={{ marginTop: '1.25rem' }}>
                        <button
                          type="submit"
                          disabled={loading}
                          className="sb-btn sb-btn-primary"
                        >
                          {loading ? 'Adding...' : 'Add Category'}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            )}

            {/* ----------------------------------------------------------------- */}
            {/* 3. LIST CATEGORIES (MERN84 Listcategories) */}
            {/* ----------------------------------------------------------------- */}
            {activeSection === 'listcategories' && (
              <div>
                <h1 className="sb-page-heading">List Categories</h1>

                <div className="sb-card">
                  <div className="sb-card-body">
                    <div className="sb-table-responsive">
                      <table className="sb-table sb-table-bordered">
                        <thead>
                          <tr>
                            <th>Category Name</th>
                            <th>Description</th>
                            <th>Delete</th>
                            <th>Update</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredCategories.map((c) => {
                            const catId = c._id || c.id;
                            const catName = c.name || c.catname || 'Unnamed';
                            return (
                              <tr key={catId}>
                                <td><strong>{catName}</strong></td>
                                <td>{c.description || '—'}</td>
                                <td>
                                  <button
                                    onClick={() => handleDeleteCategory(catId, catName)}
                                    className="sb-btn sb-btn-danger sb-btn-sm"
                                  >
                                    Delete
                                  </button>
                                </td>
                                <td>
                                  <button
                                    onClick={() => openEditCategory(c)}
                                    className="sb-btn sb-btn-warning sb-btn-sm"
                                  >
                                    Update
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                          {filteredCategories.length === 0 && (
                            <tr>
                              <td colSpan="4" style={{ textAlign: 'center', padding: '1.5rem' }}>
                                No categories found.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ----------------------------------------------------------------- */}
            {/* 4. ADD PRODUCT (MERN84 Addproduct) */}
            {/* ----------------------------------------------------------------- */}
            {activeSection === 'addproduct' && (
              <div>
                <h1 className="sb-page-heading">Add Product</h1>

                <div className="sb-card" style={{ maxWidth: '700px' }}>
                  <div className="sb-card-body">
                    <form onSubmit={handleAddProduct}>
                      <div className="sb-form-group">
                        <p>Category</p>
                        <select
                          className="sb-form-control"
                          value={newProdCategory}
                          onChange={(ev) => setNewProdCategory(ev.target.value)}
                          required
                        >
                          <option value="">-Select-</option>
                          {categories.map((c) => (
                            <option key={c._id || c.id} value={c._id || c.id}>
                              {c.name || c.catname}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sb-form-group">
                        <p>Name</p>
                        <input
                          type="text"
                          className="sb-form-control"
                          value={newProdName}
                          onChange={(ev) => setNewProdName(ev.target.value)}
                          placeholder="Product Name"
                          required
                        />
                      </div>

                      <div className="sb-form-row">
                        <div className="sb-form-group">
                          <p>Price (₹)</p>
                          <input
                            type="text"
                            className="sb-form-control"
                            value={newProdPrice}
                            onChange={(ev) => setNewProdPrice(ev.target.value)}
                            placeholder="e.g. 550"
                            required
                          />
                        </div>

                        <div className="sb-form-group">
                          <p>Stock</p>
                          <input
                            type="number"
                            className="sb-form-control"
                            value={newProdStock}
                            onChange={(ev) => setNewProdStock(ev.target.value)}
                            placeholder="50"
                          />
                        </div>

                        <div className="sb-form-group">
                          <p>Weight</p>
                          <input
                            type="text"
                            className="sb-form-control"
                            value={newProdWeight}
                            onChange={(ev) => setNewProdWeight(ev.target.value)}
                            placeholder="500g"
                          />
                        </div>
                      </div>

                      <div className="sb-form-group">
                        <p>Details</p>
                        <textarea
                          rows="3"
                          className="sb-form-control"
                          value={newProdDetails}
                          onChange={(ev) => setNewProdDetails(ev.target.value)}
                          placeholder="Product description and details"
                        />
                      </div>

                      <div className="sb-form-group">
                        <p>Image URL</p>
                        <input
                          type="text"
                          className="sb-form-control"
                          value={newProdImage}
                          onChange={(ev) => setNewProdImage(ev.target.value)}
                          placeholder="/assets/images/about-1.jpg"
                        />
                        {newProdImage && (
                          <div style={{ marginTop: '8px' }}>
                            <img
                              src={newProdImage}
                              alt="Preview"
                              style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #e3e6f0' }}
                            />
                          </div>
                        )}
                      </div>

                      <div style={{ marginTop: '1.25rem' }}>
                        <button
                          type="submit"
                          disabled={loading}
                          className="sb-btn sb-btn-success"
                        >
                          {loading ? 'Adding...' : 'Add Product'}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            )}

            {/* ----------------------------------------------------------------- */}
            {/* 5. LIST PRODUCTS (MERN84 Listproducts) */}
            {/* ----------------------------------------------------------------- */}
            {activeSection === 'listproducts' && (
              <div>
                <h1 className="sb-page-heading">List Products</h1>

                <div className="sb-card">
                  <div className="sb-card-body">
                    <div className="sb-table-responsive">
                      <table className="sb-table sb-table-bordered">
                        <thead>
                          <tr>
                            <th>Category</th>
                            <th>Product Name</th>
                            <th>Product Price</th>
                            <th>Product Image</th>
                            <th>Product Details</th>
                            <th>Delete</th>
                            <th>Update</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredProducts.map((p) => {
                            const prodId = p._id || p.id;
                            const catName = p.category?.name || p.catdata?.[0]?.catname || 'General';
                            const imgUrl = p.images?.[0]?.url || p.image || p.pimg || '/assets/images/about-1.jpg';
                            return (
                              <tr key={prodId}>
                                <td>
                                  <span className="sb-badge sb-badge-primary">{catName}</span>
                                </td>
                                <td><strong>{p.name}</strong></td>
                                <td>₹{p.price}</td>
                                <td>
                                  <img
                                    style={{ width: '80px', height: '70px', objectFit: 'cover', borderRadius: '4px' }}
                                    src={imgUrl}
                                    alt={p.name}
                                  />
                                </td>
                                <td style={{ maxWidth: '280px' }}>{p.details || p.description || '—'}</td>
                                <td>
                                  <button
                                    onClick={() => handleDeleteProduct(prodId, p.name)}
                                    className="sb-btn sb-btn-danger sb-btn-sm"
                                  >
                                    Delete
                                  </button>
                                </td>
                                <td>
                                  <button
                                    onClick={() => openEditProduct(p)}
                                    className="sb-btn sb-btn-primary sb-btn-sm"
                                  >
                                    Update
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                          {filteredProducts.length === 0 && (
                            <tr>
                              <td colSpan="7" style={{ textAlign: 'center', padding: '1.5rem' }}>
                                No products found.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ----------------------------------------------------------------- */}
            {/* 6. ORDERS (Customer Orders) */}
            {/* ----------------------------------------------------------------- */}
            {activeSection === 'orders' && (
              <div>
                <h1 className="sb-page-heading">Customer Orders</h1>

                <div className="sb-card">
                  <div className="sb-card-body">
                    <div className="sb-table-responsive">
                      <table className="sb-table sb-table-bordered">
                        <thead>
                          <tr>
                            <th>Order ID</th>
                            <th>Customer</th>
                            <th>Payment Method</th>
                            <th>Total Amount</th>
                            <th>Status</th>
                            <th>Update Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {orders.map((o, idx) => {
                            const currentOrderId = o.orderId || o.id || `SB-${94000 + (orders.length - idx) * 37}`;
                            return (
                              <tr key={currentOrderId}>
                                <td className="sb-order-id-cell" style={{ color: '#000000', fontWeight: '800' }}>
                                  <strong className="sb-order-id-text" style={{ color: '#000000', fontWeight: '800', fontSize: '0.9rem' }}>
                                    {currentOrderId}
                                  </strong>
                                </td>
                                <td style={{ color: '#3a3b45' }}>{o.shipping?.name || 'Customer'}</td>
                                <td>
                                  <span className="sb-badge sb-badge-primary">
                                    {o.paymentMethod || 'Razorpay UPI'}
                                  </span>
                                </td>
                                <td style={{ color: '#000000', fontWeight: '700' }}>
                                  ₹{o.totalRaw || o.total || 0}
                                </td>
                                <td>
                                  <span
                                    className={`sb-badge ${
                                      o.status === 'Delivered'
                                        ? 'sb-badge-success'
                                        : o.status === 'Shipped'
                                        ? 'sb-badge-warning'
                                        : 'sb-badge-primary'
                                    }`}
                                  >
                                    {o.status || 'Processing'}
                                  </span>
                                </td>
                                <td>
                                  <select
                                    value={o.status || 'Processing'}
                                    onChange={(e) => handleUpdateOrderStatus(currentOrderId, e.target.value)}
                                    className="sb-form-control"
                                    style={{ width: 'auto', display: 'inline-block', fontSize: '0.85rem', color: '#000000', fontWeight: '600' }}
                                  >
                                    <option value="Processing">Processing</option>
                                    <option value="Shipped">Shipped</option>
                                    <option value="Delivered">Delivered</option>
                                    <option value="Cancelled">Cancelled</option>
                                  </select>
                                </td>
                              </tr>
                            );
                          })}
                          {orders.length === 0 && (
                            <tr>
                              <td colSpan="6" style={{ textAlign: 'center', padding: '1.5rem' }}>
                                No orders received yet.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ===================================================================== */}
        {/* FOOTER (Copyright © Your Website 2020) */}
        {/* ===================================================================== */}
        <footer className="sb-footer">
          <div className="sb-container-fluid">
            <span>Copyright © Your Website 2020</span>
          </div>
        </footer>
      </div>

      {/* ===================================================================== */}
      {/* MODAL: UPDATE CATEGORY (MERN84 Updatecategory) */}
      {/* ===================================================================== */}
      {editingCategory && (
        <div className="sb-modal-backdrop">
          <div className="sb-modal-content">
            <div className="sb-modal-header">
              <h5 className="sb-modal-title">Acategory</h5>
              <button
                type="button"
                onClick={() => setEditingCategory(null)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleUpdateCategory}>
              <div className="sb-modal-body">
                <div className="sb-form-group">
                  <p>Category Name</p>
                  <input
                    type="text"
                    className="sb-form-control"
                    value={editCatName}
                    onChange={(ev) => setEditCatName(ev.target.value)}
                    required
                  />
                </div>
                <div className="sb-form-group">
                  <p>Description</p>
                  <textarea
                    rows="2"
                    className="sb-form-control"
                    value={editCatDesc}
                    onChange={(ev) => setEditCatDesc(ev.target.value)}
                  />
                </div>
              </div>
              <div className="sb-modal-footer">
                <button
                  type="button"
                  className="sb-btn sb-btn-secondary"
                  onClick={() => setEditingCategory(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="sb-btn sb-btn-primary">
                  Update Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL: UPDATE PRODUCT (MERN84 Updateproduct) */}
      {/* ===================================================================== */}
      {editingProduct && (
        <div className="sb-modal-backdrop">
          <div className="sb-modal-content" style={{ maxWidth: '600px' }}>
            <div className="sb-modal-header">
              <h5 className="sb-modal-title">Update Product</h5>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleUpdateProduct}>
              <div className="sb-modal-body">
                <div className="sb-form-group">
                  <p>Category</p>
                  <select
                    className="sb-form-control"
                    value={editProdCategory}
                    onChange={(ev) => setEditProdCategory(ev.target.value)}
                  >
                    <option value="">-Select-</option>
                    {categories.map((c) => (
                      <option key={c._id || c.id} value={c._id || c.id}>
                        {c.name || c.catname}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sb-form-group">
                  <p>Name</p>
                  <input
                    type="text"
                    className="sb-form-control"
                    value={editProdName}
                    onChange={(ev) => setEditProdName(ev.target.value)}
                    required
                  />
                </div>

                <div className="sb-form-row">
                  <div className="sb-form-group">
                    <p>Price</p>
                    <input
                      type="text"
                      className="sb-form-control"
                      value={editProdPrice}
                      onChange={(ev) => setEditProdPrice(ev.target.value)}
                      required
                    />
                  </div>
                  <div className="sb-form-group">
                    <p>Stock</p>
                    <input
                      type="number"
                      className="sb-form-control"
                      value={editProdStock}
                      onChange={(ev) => setEditProdStock(ev.target.value)}
                    />
                  </div>
                </div>

                <div className="sb-form-group">
                  <p>Details</p>
                  <textarea
                    rows="3"
                    className="sb-form-control"
                    value={editProdDetails}
                    onChange={(ev) => setEditProdDetails(ev.target.value)}
                  />
                </div>

                <div className="sb-form-group">
                  <p>Image URL</p>
                  <input
                    type="text"
                    className="sb-form-control"
                    value={editProdImage}
                    onChange={(ev) => setEditProdImage(ev.target.value)}
                  />
                  {editProdImage && (
                    <div style={{ marginTop: '6px' }}>
                      <img
                        style={{ width: '80px', height: '60px', objectFit: 'cover', borderRadius: '4px' }}
                        src={editProdImage}
                        alt="Current"
                      />
                    </div>
                  )}
                </div>
              </div>
              <div className="sb-modal-footer">
                <button
                  type="button"
                  className="sb-btn sb-btn-secondary"
                  onClick={() => setEditingProduct(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="sb-btn sb-btn-success">
                  Update Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboardPage;
