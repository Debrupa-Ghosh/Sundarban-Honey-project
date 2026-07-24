import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Quote } from 'lucide-react';
import './Testimonials.css';

const testimonials = [
  {
    id: 1,
    name: "Priya Sharma",
    location: "Mumbai",
    text: "The taste is incredibly rich and complex. You can actually taste the wild flora. It's the best honey I've ever had, and knowing it supports the Mouyals makes it even sweeter.",
    rating: 5
  },
  {
    id: 2,
    name: "Rahul Banerjee",
    location: "Kolkata",
    text: "Authentic Sundarban honey is hard to find. The packaging was premium, delivery was fast, and the quality is unmistakable. Highly recommended!",
    rating: 5
  },
  {
    id: 3,
    name: "Anita Desai",
    location: "Delhi",
    text: "I use this honey for medicinal purposes. The pure, raw nature of it has been wonderful. It's truly a premium product straight from the source.",
    rating: 4
  }
];

const Testimonials = () => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1));
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="section testimonials">
      <div className="container">
        <div className="section-header">
          <span className="section-subtitle">TESTIMONIALS</span>
          <h2>What Our Customers Say</h2>
          <div className="gold-divider"></div>
        </div>

        <div className="testimonial-slider">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.5 }}
              className="testimonial-card"
            >
              <Quote size={48} className="testimonial-quote-icon" />
              <div className="testimonial-rating">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    size={20} 
                    className={i < testimonials[current].rating ? "star-filled" : "star-empty"} 
                  />
                ))}
              </div>
              <p className="testimonial-text">"{testimonials[current].text}"</p>
              <div className="testimonial-author">
                <div className="author-avatar">
                  {testimonials[current].name.charAt(0)}
                </div>
                <div>
                  <h4 className="author-name">{testimonials[current].name}</h4>
                  <span className="author-location">{testimonials[current].location}</span>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="testimonial-dots">
            {testimonials.map((_, idx) => (
              <button
                key={idx}
                className={`dot ${idx === current ? 'active' : ''}`}
                onClick={() => setCurrent(idx)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
