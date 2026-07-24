import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import './Newsletter.css';

const Newsletter = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.5 });

  return (
    <section className="newsletter-section" ref={ref}>
      <div className="container">
        <motion.div 
          className="newsletter-card"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.6 }}
        >
          <div className="newsletter-content">
            <h2>Join Our Community</h2>
            <p>Subscribe to our newsletter to receive updates on new harvests, exclusive offers, and stories from the Sundarbans.</p>
            <form className="newsletter-form" onSubmit={(e) => e.preventDefault()}>
              <input type="email" placeholder="Enter your email address" required />
              <button type="submit" className="btn btn-primary">Subscribe</button>
            </form>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Newsletter;
