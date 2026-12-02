import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Sparkles, ShieldCheck } from 'lucide-react';
import './AboutSundarbans.css';

const AboutSundarbans = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });

  const stats = [
    { value: '10,000+', label: 'Sq Km Forest' },
    { value: '500+', label: 'Species' },
    { value: '100+', label: 'Years Tradition' },
    { value: 'UNESCO', label: 'Heritage Site' }
  ];

  return (
    <section className="section about-sundarbans" ref={ref}>
      <div className="container">
        <div className="about-grid">
          {/* Left: Editorial Story Content */}
          <motion.div 
            className="about-content"
            initial={{ opacity: 0, x: -50 }}
            animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -50 }}
            transition={{ duration: 0.8 }}
          >
            <span className="section-subtitle">DISCOVER</span>
            <h2>The Magical Sundarbans</h2>
            <div className="gold-divider" style={{ margin: '1rem 0 2rem 0' }}></div>
            
            <p>
              The Sundarbans, a UNESCO World Heritage site, is the largest continuous mangrove forest in the world. 
              Straddling the border of India and Bangladesh, it's a mystical realm where land meets sea in a complex network of tidal waterways and islands.
            </p>
            <p>
              This unique ecosystem is home to the majestic Royal Bengal Tiger, saltwater crocodiles, and hundreds of bird species. 
              But deep within these dense mangroves lies another treasure—the wild honey of the Sundarbans.
            </p>
            <p>
              For generations, the local communities known as 'Mouyals' have braved these dangerous forests during the spring season to harvest 
              this rare, multi-floral honey. It's a dangerous tradition requiring deep respect for nature and immense courage.
            </p>
          </motion.div>

          {/* Right: Single Featured Image Showcase */}
          <motion.div 
            className="about-images-single"
            initial={{ opacity: 0, x: 50 }}
            animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: 50 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            {/* Ambient golden aura & backdrop accent frame */}
            <div className="single-backdrop-glow"></div>
            <div className="single-backdrop-frame"></div>

            {/* Featured Traditional Mouyal Harvester Image */}
            <motion.div 
              className="single-img-wrapper"
              whileHover={{ scale: 1.02 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
            >
              <img 
                src="/assets/images/about-2.jpg" 
                alt="Traditional Mouyal Honey Harvesters" 
              />
              <div className="single-img-overlay"></div>
              
              <div className="single-img-badge">
                <ShieldCheck size={16} className="badge-icon" />
                <span>Traditional Mouyal Harvesters</span>
              </div>
            </motion.div>

            {/* Floating Luxury Quality Badge */}
            <motion.div 
              className="floating-experience-badge"
              initial={{ scale: 0, rotate: -8 }}
              animate={isInView ? { scale: 1, rotate: 0 } : { scale: 0, rotate: -8 }}
              transition={{ duration: 0.6, delay: 0.5, type: 'spring' }}
            >
              <div className="badge-icon-box">
                <Sparkles size={20} />
              </div>
              <div className="badge-text-box">
                <span className="badge-title">100% Wild & Raw</span>
                <span className="badge-subtitle">Direct from Forest Hives</span>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Bottom Stats */}
        <motion.div 
          className="about-stats"
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          {stats.map((stat, idx) => (
            <div key={idx} className="stat-card">
              <h3 className="stat-value">{stat.value}</h3>
              <p className="stat-label">{stat.label}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default AboutSundarbans;
