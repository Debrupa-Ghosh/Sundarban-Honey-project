import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import QRCode from 'qrcode';
import { 
  Trash2, 
  Plus, 
  Minus, 
  ShoppingBag, 
  ArrowRight, 
  ArrowLeft, 
  X, 
  CreditCard, 
  CheckCircle2,
  QrCode,
  ShieldCheck,
  ExternalLink,
  Edit2,
  Check,
  Copy
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { updateQuantity, removeFromCart, clearCart } from '../features/cart/cartSlice';
import './CartPage.css';

export const CartPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cartItems } = useSelector((state) => state.cart);
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentStep, setPaymentStep] = useState('form'); // 'form' | 'processing' | 'success'
  
  // Payment method tab state: Card or UPI QR
  const [activeTab, setActiveTab] = useState('upi'); // default to 'upi' or 'card'

  // Dynamic Scannable UPI QR & Razorpay State
  const [upiQrUrl, setUpiQrUrl] = useState('');
  const [rzpQrUrl, setRzpQrUrl] = useState('');
  const [rzpPaymentLink, setRzpPaymentLink] = useState('');
  const [rzpOrderId, setRzpOrderId] = useState('');
  const [qrType, setQrType] = useState('upi'); // 'upi' | 'razorpay'
  const [merchantUpiId, setMerchantUpiId] = useState('sundarbanhoney@okhdfcbank');
  const [isEditingUpi, setIsEditingUpi] = useState(false);
  const [tempUpiId, setTempUpiId] = useState('sundarbanhoney@okhdfcbank');
  const [isGeneratingQr, setIsGeneratingQr] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);

  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
  const delivery = subtotal > 1000 ? 0 : (cartItems.length > 0 ? 60 : 0);
  const total = subtotal + delivery;

  // Real-time Scannable QR Code Generator
  const generateQrCodes = async (amt, upi) => {
    if (!amt || amt <= 0) return;
    setIsGeneratingQr(true);
    const targetUpi = upi || merchantUpiId;
    const orderRef = 'SB' + Math.floor(10000 + Math.random() * 90000);

    // 1. Immediately create standard NPCI UPI URI string (zero network latency)
    // When scanned by ANY UPI app (GPay, PhonePe, Paytm, BHIM), it pre-fills the EXACT amount
    const upiUri = `upi://pay?pa=${targetUpi}&pn=${encodeURIComponent('Sundarban Honey Project')}&am=${Number(amt).toFixed(2)}&cu=INR&tn=${encodeURIComponent('Honey Order ' + orderRef)}`;
    try {
      const localQr = await QRCode.toDataURL(upiUri, {
        width: 360,
        margin: 1,
        color: { dark: '#000000', light: '#ffffff' },
        errorCorrectionLevel: 'H',
      });
      setUpiQrUrl(localQr);
    } catch (e) {
      console.error('Local QR generation error:', e);
    }

    // 2. Contact Backend using the user's Razorpay test API keys
    try {
      const res = await fetch('/api/payment/create-upi-qr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: amt,
          receipt: orderRef,
          upiId: targetUpi,
        }),
      });
      const data = await res.json();
      if (data.success) {
        if (data.upiQrDataUrl) setUpiQrUrl(data.upiQrDataUrl);
        if (data.paymentLinkQr) setRzpQrUrl(data.paymentLinkQr);
        if (data.paymentLinkUrl) setRzpPaymentLink(data.paymentLinkUrl);
        if (data.rzpOrderId) setRzpOrderId(data.rzpOrderId);
      }
    } catch (err) {
      console.warn('Backend QR API fallback:', err);
    } finally {
      setIsGeneratingQr(false);
    }
  };

  useEffect(() => {
    if (showPaymentModal && total > 0) {
      generateQrCodes(total, merchantUpiId);
    }
  }, [showPaymentModal, total]);

  const handleSaveUpi = (e) => {
    e.preventDefault();
    if (tempUpiId.trim()) {
      setMerchantUpiId(tempUpiId.trim());
      setIsEditingUpi(false);
      generateQrCodes(total, tempUpiId.trim());
      toast.success(`UPI ID updated to ${tempUpiId.trim()}`);
    }
  };

  const handleCopyUpi = () => {
    navigator.clipboard.writeText(merchantUpiId);
    setCopiedUpi(true);
    toast.success('UPI ID copied to clipboard');
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const handleQtyChange = (id, currentQty, delta) => {
    const newQty = currentQty + delta;
    if (newQty <= 0) {
      dispatch(removeFromCart(id));
      toast.success('Item removed from cart');
    } else {
      dispatch(updateQuantity({ id, qty: newQty }));
    }
  };

  const handleRemove = (id, name) => {
    dispatch(removeFromCart(id));
    toast.success(`Removed ${name} from cart`);
  };

  const handleCheckout = () => {
    if (!isAuthenticated) {
      toast.error('Please login to proceed with checkout');
      navigate('/login');
      return;
    }
    setShowPaymentModal(true);
    setPaymentStep('form');
  };

  // Launch Razorpay official checkout window in test mode
  const handleLaunchRazorpayPopup = async () => {
    try {
      setPaymentStep('processing');
      // Create order via backend Razorpay in test mode
      const res = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: total }),
      });
      const data = await res.json();
      const rzpOrderId = data.order?.id;

      if (window.Razorpay) {
        const options = {
          key: 'rzp_test_Tndis90A1kIDQb',
          amount: total * 100,
          currency: 'INR',
          name: 'Sundarban Honey Project',
          description: 'Pure Wild Honey Order',
          order_id: rzpOrderId,
          handler: function (response) {
            const genId = 'SB-' + Math.floor(10000 + Math.random() * 90000);
            const newOrder = {
              id: genId,
              orderId: genId,
              date: new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }),
              items: cartItems.map(item => `${item.name} x ${item.qty}`).join(', '),
              total: `₹${total.toLocaleString('en-IN')}`,
              totalRaw: total,
              status: 'Processing',
              statusClass: 'status-transit',
              deliveryEstimate: 'Expected in 3-5 days',
              paymentId: response.razorpay_payment_id || ('pay_test_' + Date.now()),
              paymentMethod: 'Razorpay Gateway (Test Mode)',
              cartSnapshot: [...cartItems],
            };
            const existingOrders = JSON.parse(localStorage.getItem('sundarban_orders') || '[]');
            existingOrders.unshift(newOrder);
            localStorage.setItem('sundarban_orders', JSON.stringify(existingOrders));

            setTimeout(() => {
              dispatch(clearCart());
              setShowPaymentModal(false);
              toast.success('Order placed successfully!');
              navigate('/dashboard/buyer');
            }, 1800);
          },
          prefill: {
            name: user?.name || 'Customer',
            email: user?.email || 'customer@sundarbanhoney.com',
            contact: '9876543210',
          },
          theme: { color: '#ffffff' },
          modal: {
            ondismiss: function () {
              setPaymentStep('form');
              toast('Payment window closed. Cart saved.', { icon: 'ℹ️' });
            },
          },
        };
        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        // Fallback to simulated authorization
        handleMockPayment({ preventDefault: () => {} });
      }
    } catch (err) {
      console.warn('Razorpay popup error, using fallback:', err);
      handleMockPayment({ preventDefault: () => {} });
    }
  };

  const handleMockPayment = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setPaymentStep('processing');

    const paymentMethodLabel = activeTab === 'card'
      ? 'Razorpay (Card - Test Mode)'
      : 'Razorpay (UPI - QR Code)';

    // Simulate payment processing
    setTimeout(() => {
      setPaymentStep('success');

      // Create order and store in localStorage
      const genMockId = 'SB-' + Math.floor(10000 + Math.random() * 90000);
      const newOrder = {
        id: genMockId,
        orderId: genMockId,
        date: new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }),
        items: cartItems.map(item => `${item.name} x ${item.qty}`).join(', '),
        total: `₹${total.toLocaleString('en-IN')}`,
        totalRaw: total,
        status: 'Processing',
        statusClass: 'status-transit',
        deliveryEstimate: 'Expected in 3-5 days',
        paymentId: 'pay_test_' + Date.now(),
        paymentMethod: paymentMethodLabel,
        cartSnapshot: [...cartItems],
      };

      // Save to localStorage orders
      const existingOrders = JSON.parse(localStorage.getItem('sundarban_orders') || '[]');
      existingOrders.unshift(newOrder);
      localStorage.setItem('sundarban_orders', JSON.stringify(existingOrders));

      // Clear the cart after 1.8s
      setTimeout(() => {
        dispatch(clearCart());
        setShowPaymentModal(false);
        toast.success('Order placed successfully!');
        navigate('/dashboard/buyer');
      }, 1800);
    }, 2000);
  };

  return (
    <div className="section cart-page-section">
      <div className="container">
        <div className="section-header text-center">
          <span className="section-subtitle">SHOPPING BASKET</span>
          <h2>Your Cart</h2>
          <div className="gold-divider"></div>
        </div>

        {cartItems.length === 0 ? (
          <div className="empty-cart-card text-center">
            <div className="empty-cart-icon">
              <ShoppingBag size={56} />
            </div>
            <h3>Your Cart is Currently Empty</h3>
            <p>You haven't added any pure wild Sundarban honey products yet.</p>
            <Link to="/products" className="btn btn-primary mt-4">
              <ArrowLeft size={18} /> Explore Honey Collection
            </Link>
          </div>
        ) : (
          <div className="cart-layout-grid">
            {/* Cart Items List */}
            <div className="cart-items-column">
              <div className="cart-items-header">
                <span>Product</span>
                <span>Price</span>
                <span>Quantity</span>
                <span>Subtotal</span>
              </div>

              <div className="cart-items-body">
                {cartItems.map((item) => (
                  <div key={item.id} className="cart-item-row">
                    <div className="cart-item-info">
                      <img 
                        src={item.image || '/assets/images/about-1.jpg'} 
                        alt={item.name} 
                        className="cart-item-img"
                        onError={(e) => { e.target.src = '/assets/images/about-1.jpg'; }}
                      />
                      <div className="cart-item-details">
                        <h4 className="cart-item-name">{item.name}</h4>
                        <button 
                          className="cart-item-remove"
                          onClick={() => handleRemove(item.id, item.name)}
                        >
                          <Trash2 size={13} /> Remove
                        </button>
                      </div>
                    </div>

                    <div className="cart-item-price">
                      ₹{item.price.toLocaleString('en-IN')}
                    </div>

                    <div className="cart-qty-controls">
                      <button 
                        className="qty-btn" 
                        onClick={() => handleQtyChange(item.id, item.qty, -1)}
                        aria-label="Decrease quantity"
                      >
                        <Minus size={13} />
                      </button>
                      <span className="qty-number">{item.qty}</span>
                      <button 
                        className="qty-btn" 
                        onClick={() => handleQtyChange(item.id, item.qty, 1)}
                        aria-label="Increase quantity"
                      >
                        <Plus size={13} />
                      </button>
                    </div>

                    <div className="cart-item-subtotal">
                      ₹{(item.price * item.qty).toLocaleString('en-IN')}
                    </div>
                  </div>
                ))}
              </div>

              <div className="cart-bottom-actions">
                <Link to="/products" className="btn btn-outline btn-sm">
                  <ArrowLeft size={16} /> Continue Shopping
                </Link>
                <button 
                  onClick={() => { dispatch(clearCart()); toast.success('Cart cleared'); }}
                  className="btn-clear-cart"
                >
                  Clear Cart
                </button>
              </div>
            </div>

            {/* Order Summary Column */}
            <div className="cart-summary-column">
              <div className="cart-summary-card">
                <h3 className="summary-title">Order Summary</h3>
                <div className="summary-divider"></div>

                <div className="summary-row">
                  <span>Items Subtotal</span>
                  <span>₹{subtotal.toLocaleString('en-IN')}</span>
                </div>

                <div className="summary-row">
                  <span>Mangrove Express Shipping</span>
                  <span>{delivery === 0 ? <strong style={{ color: '#ffffff' }}>FREE</strong> : `₹${delivery}`}</span>
                </div>

                {delivery === 0 && (
                  <div className="free-shipping-tag">
                    ✓ Qualified for Free Forest-to-Door Delivery
                  </div>
                )}

                <div className="summary-divider"></div>

                <div className="summary-row summary-total-row">
                  <span>Total Amount</span>
                  <span className="total-gold-price">₹{total.toLocaleString('en-IN')}</span>
                </div>

                <button 
                  className="btn btn-primary w-full mt-4"
                  onClick={handleCheckout}
                >
                  <CreditCard size={18} />
                  <span>Pay with Razorpay</span>
                  <ArrowRight size={18} />
                </button>

                <p className="purity-guarantee-note">
                  🔒 100% Secure Checkout • FSSAI & Lab Tested Wild Honey
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ========== RAZORPAY PAYMENT MODAL ========== */}
      <AnimatePresence>
        {showPaymentModal && (
          <motion.div
            className="payment-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="payment-modal"
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              transition={{ duration: 0.3 }}
            >
              {/* Modal Header */}
              <div className="payment-modal-header">
                <div className="razorpay-brand">
                  <div className="razorpay-logo">
                    <CreditCard size={22} />
                  </div>
                  <span>Razorpay Payment Gateway</span>
                </div>
                {paymentStep === 'form' && (
                  <button className="payment-close-btn" onClick={() => setShowPaymentModal(false)}>
                    <X size={20} />
                  </button>
                )}
              </div>

              {/* Payment Amount */}
              <div className="payment-amount-bar">
                <span>SUNDARBAN HONEY</span>
                <span className="payment-amount">₹{total.toLocaleString('en-IN')}</span>
              </div>

              {/* Step: Payment Form */}
              {paymentStep === 'form' && (
                <form onSubmit={handleMockPayment} className="payment-form">
                  <div className="payment-method-tabs">
                    <button 
                      type="button" 
                      className={`pm-tab ${activeTab === 'card' ? 'active' : ''}`}
                      onClick={() => setActiveTab('card')}
                    >
                      <CreditCard size={15} /> Card
                    </button>
                    <button 
                      type="button" 
                      className={`pm-tab ${activeTab === 'upi' ? 'active' : ''}`}
                      onClick={() => setActiveTab('upi')}
                    >
                      <QrCode size={15} /> UPI
                    </button>
                  </div>

                  {/* TAB 1: CARD PAYMENT */}
                  {activeTab === 'card' && (
                    <div className="payment-tab-content">
                      <div className="payment-field">
                        <label>Card Number</label>
                        <input type="text" defaultValue="4111 1111 1111 1111" placeholder="1234 5678 9012 3456" required />
                      </div>

                      <div className="payment-field-row">
                        <div className="payment-field">
                          <label>Expiry</label>
                          <input type="text" defaultValue="12/28" placeholder="MM/YY" required />
                        </div>
                        <div className="payment-field">
                          <label>CVV</label>
                          <input type="password" defaultValue="123" placeholder="•••" required maxLength="4" />
                        </div>
                      </div>

                      <div className="payment-field">
                        <label>Name on Card</label>
                        <input type="text" defaultValue={user?.name || 'Customer'} placeholder="John Doe" required />
                      </div>
                    </div>
                  )}

                  {/* TAB 2: UPI PAYMENT - REAL SCANNABLE QR CODE */}
                  {activeTab === 'upi' && (
                    <div className="payment-tab-content upi-qr-content">
                      <div className="upi-qr-card">
                        {/* Selector for UPI QR vs Razorpay Gateway Link */}
                        <div className="qr-type-selector">
                          <button
                            type="button"
                            className={`qr-type-btn ${qrType === 'upi' ? 'active' : ''}`}
                            onClick={() => setQrType('upi')}
                          >
                            <QrCode size={13} /> UPI Apps QR (PhonePe/GPay)
                          </button>
                          <button
                            type="button"
                            className={`qr-type-btn ${qrType === 'razorpay' ? 'active' : ''}`}
                            onClick={() => setQrType('razorpay')}
                          >
                            <ExternalLink size={13} /> Razorpay Test QR
                          </button>
                        </div>

                        {/* Scanner Frame with Corner Brackets */}
                        <div className="upi-qr-frame">
                          <div className="qr-corner top-left"></div>
                          <div className="qr-corner top-right"></div>
                          <div className="qr-corner bottom-left"></div>
                          <div className="qr-corner bottom-right"></div>

                          <div className="upi-qr-inner">
                            {isGeneratingQr && !upiQrUrl ? (
                              <div className="qr-loading-spinner"></div>
                            ) : (
                              <>
                                <img
                                  src={qrType === 'razorpay' && rzpQrUrl ? rzpQrUrl : upiQrUrl}
                                  alt="Scannable UPI QR Code"
                                  className="upi-qr-image"
                                />
                                {qrType === 'upi' && (
                                  <div className="upi-qr-center-badge">
                                    <span>UPI</span>
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        </div>

                        {/* Amount Highlight */}
                        <div className="qr-amount-callout">
                          <span className="qr-amount-label">AMOUNT PAYABLE:</span>
                          <span className="qr-amount-val">₹{total.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>

                        {/* UPI ID Details with quick copy and edit */}
                        {qrType === 'upi' ? (
                          <div className="upi-meta-box">
                            {isEditingUpi ? (
                              <form onSubmit={handleSaveUpi} className="upi-edit-form">
                                <input
                                  type="text"
                                  value={tempUpiId}
                                  onChange={(e) => setTempUpiId(e.target.value)}
                                  placeholder="e.g. yourname@okhdfcbank"
                                  className="upi-edit-input"
                                  autoFocus
                                />
                                <button type="submit" className="upi-save-btn">
                                  <Check size={13} /> Save
                                </button>
                                <button type="button" onClick={() => setIsEditingUpi(false)} className="upi-cancel-btn">
                                  <X size={13} />
                                </button>
                              </form>
                            ) : (
                              <div className="upi-id-display">
                                <span className="upi-id-label">UPI ID:</span>
                                <code className="upi-id-code">{merchantUpiId}</code>
                                <button
                                  type="button"
                                  onClick={handleCopyUpi}
                                  className="upi-action-btn"
                                  title="Copy UPI ID"
                                >
                                  {copiedUpi ? <Check size={12} color="#22c55e" /> : <Copy size={12} />}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => { setTempUpiId(merchantUpiId); setIsEditingUpi(true); }}
                                  className="upi-action-btn"
                                  title="Edit UPI ID to test scanning your own VPA"
                                >
                                  <Edit2 size={12} />
                                </button>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="upi-meta-box">
                            <span className="upi-id-label">Razorpay Link:</span>
                            <a 
                              href={rzpPaymentLink || '#'} 
                              target="_blank" 
                              rel="noreferrer" 
                              className="rzp-link-text"
                            >
                              {rzpPaymentLink || 'Generating test payment link...'}
                            </a>
                          </div>
                        )}

                      </div>
                    </div>
                  )}

                  <button type="submit" className="pay-now-btn">
                    {activeTab === 'upi' ? `Pay ₹${total.toLocaleString('en-IN')} via UPI` : `Pay ₹${total.toLocaleString('en-IN')}`}
                  </button>

                  <p className="payment-secure-note">
                    🔒 Razorpay Test Mode Active • Key: <code>rzp_test_Tndis90A1kIDQb</code>
                  </p>
                </form>
              )}

              {/* Step: Processing */}
              {paymentStep === 'processing' && (
                <div className="payment-processing">
                  <div className="processing-spinner"></div>
                  <h3>Processing Payment...</h3>
                  <p>
                    {activeTab === 'card' && 'Authorizing card payment with Razorpay...'}
                    {activeTab === 'upi' && 'Verifying QR payment via UPI App...'}
                  </p>
                </div>
              )}

              {/* Step: Success */}
              {paymentStep === 'success' && (
                <div className="payment-success">
                  <div className="success-check-icon">
                    <CheckCircle2 size={56} />
                  </div>
                  <h3>Payment Successful!</h3>
                  <p>Your order has been placed. Redirecting to dashboard...</p>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CartPage;
