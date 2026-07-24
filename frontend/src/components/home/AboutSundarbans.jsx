import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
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

          <motion.div 
            className="about-images"
            initial={{ opacity: 0, x: 50 }}
            animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: 50 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <div className="img-wrapper img-1">
              <img src="/assets/images/about-1.jpg" alt="Sundarbans Ecosystem" />
            </div>
            <div className="img-wrapper img-2">
              <img src="/assets/images/about-2.jpg" alt="Honey Tradition" />
            </div>
          </motion.div>
        </div>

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
