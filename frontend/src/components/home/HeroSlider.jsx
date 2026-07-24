import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import './HeroSlider.css';

const slides = [
  {
    id: 1,
    image: '/assets/images/hero-1.jpg',
    subtitle: 'FROM THE HEART OF SUNDARBANS',
    title: 'PURE SUNDARBAN WILD HONEY',
    desc: 'Experience the untamed essence of the world\'s largest mangrove forest. Every drop tells a story of nature\'s pristine beauty.'
  },
  {
    id: 2,
    image: '/assets/images/hero-2.jpg',
    subtitle: 'THE MOUYAL TRADITION',
    title: 'GENERATIONS OF COURAGE',
    desc: 'Harvested by traditional honey collectors who brave the deep forests, continuing a legacy that spans over a century.'
  },
  {
    id: 3,
    image: '/assets/images/hero-3.jpg',
    subtitle: 'NATURE\'s LIQUID GOLD',
    title: 'RICH, RAW & UNFILTERED',
    desc: 'Packed with wild pollen, antioxidants, and a unique flavor profile that can only come from the diverse flora of the mangroves.'
  },
  {
    id: 4,
    image: '/assets/images/hero-4.jpg',
    subtitle: 'WILDLIFE CONSERVATION',
    title: 'SUSTAINABLE HARVESTING',
    desc: 'Our ethical collection methods ensure the protection of the fragile ecosystem and the majestic Royal Bengal Tiger.'
  }
];

const HeroSlider = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => setCurrentSlide(prev => (prev === slides.length - 1 ? 0 : prev + 1));
  const prevSlide = () => setCurrentSlide(prev => (prev === 0 ? slides.length - 1 : prev - 1));

  return (
    <div className="hero-slider">
      <AnimatePresence mode="wait">
        {slides.map((slide, index) => (
          index === currentSlide && (
            <motion.div
              key={slide.id}
              className="slide"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1 }}
            >
              <div 
                className="slide-bg" 
                style={{ backgroundImage: `url(${slide.image})` }}
              />
              <div className="slide-overlay" />
              
              <div className="slide-content container">
                <motion.span 
                  className="slide-subtitle"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.8 }}
                >
                  {slide.subtitle}
                </motion.span>
                
                <motion.h1 
                  className="slide-title"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.8 }}
                >
                  {slide.title}
                </motion.h1>
                
                <motion.p 
                  className="slide-desc"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6, duration: 0.8 }}
                >
                  {slide.desc}
                </motion.p>
                
                <motion.div 
                  className="slide-buttons"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8, duration: 0.8 }}
                >
                  <Link to="/products" className="btn btn-primary">Explore Honey</Link>
                  <Link to="/register?role=seller" className="btn btn-outline-white">Become a Collector</Link>
                  <Link to="/about" className="btn-link text-white">
                    Learn More <ArrowRight size={18} />
                  </Link>
                </motion.div>
              </div>
            </motion.div>
          )
        ))}
      </AnimatePresence>

      <button className="slider-arrow arrow-prev" onClick={prevSlide}>
        <ChevronLeft size={32} />
      </button>
      <button className="slider-arrow arrow-next" onClick={nextSlide}>
        <ChevronRight size={32} />
      </button>

      <div className="slider-dots">
        {slides.map((_, index) => (
          <button
            key={index}
            className={`slider-dot ${index === currentSlide ? 'active' : ''}`}
            onClick={() => setCurrentSlide(index)}
          />
        ))}
      </div>
    </div>
  );
};

export default HeroSlider;
