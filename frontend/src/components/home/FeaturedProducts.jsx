import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { ShoppingBag, Star } from 'lucide-react';
import './FeaturedProducts.css';

const dummyProducts = [
  { id: 1, name: "Pure Wild Honey", price: 599, category: "Raw Honey", rating: 5, image: "/assets/images/hero-3.jpg" },
  { id: 2, name: "Fresh Honeycomb", price: 899, category: "Honeycomb", rating: 4.8, image: "/assets/images/hero-3.jpg" },
  { id: 3, name: "Natural Beeswax", price: 349, category: "By-Products", rating: 4.5, image: "/assets/images/hero-3.jpg" },
  { id: 4, name: "Premium Gift Box", price: 1499, category: "Gifts", rating: 5, image: "/assets/images/hero-3.jpg" }
];

const FeaturedProducts = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });

  return (
    <section className="section featured-products" ref={ref}>
      <div className="container">
        <div className="section-header">
          <span className="section-subtitle">OUR COLLECTION</span>
          <h2>Premium Wild Honey</h2>
          <div className="gold-divider"></div>
        </div>

        <div className="products-grid">
          {dummyProducts.map((product, idx) => (
            <motion.div 
              key={product.id}
              className="product-card"
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
            >
              <div className="product-img-wrapper">
                <img src={product.image} alt={product.name} />
                <div className="product-overlay">
                  <button className="btn btn-primary add-to-cart-btn">
                    <ShoppingBag size={18} /> Add to Cart
                  </button>
                </div>
                <span className="category-badge">{product.category}</span>
              </div>
              <div className="product-info">
                <div className="product-rating">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={14} className={i < Math.floor(product.rating) ? "star-filled" : "star-empty"} />
                  ))}
                </div>
                <Link to={`/product/${product.id}`}>
                  <h3 className="product-name">{product.name}</h3>
                </Link>
                <div className="product-price">₹{product.price}</div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="text-center" style={{ marginTop: '3rem' }}>
          <Link to="/products" className="btn btn-outline">View All Products</Link>
        </div>
      </div>
    </section>
  );
};

export default FeaturedProducts;
