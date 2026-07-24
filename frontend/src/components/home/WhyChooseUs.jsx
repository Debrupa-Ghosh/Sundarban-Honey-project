import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Shield, Users, Leaf, Heart, Link2, TreePine } from 'lucide-react';
import './WhyChooseUs.css';

const features = [
  {
    icon: <Shield size={32} />,
    title: "100% Pure & Authentic",
    desc: "Unprocessed, unheated, and unfiltered. Raw honey exactly as nature intended."
  },
  {
    icon: <Users size={32} />,
    title: "Direct from Collectors",
    desc: "By cutting out middlemen, we ensure fair compensation for the Mouyal community."
  },
  {
    icon: <TreePine size={32} />,
    title: "Mangrove Flora",
    desc: "Unique multi-floral nectar from Khalisha, Goran, and Kewra mangrove trees."
  },
  {
    icon: <Leaf size={32} />,
    title: "Sustainable Harvest",
    desc: "Ethical collection methods that protect the bee colonies and the delicate ecosystem."
  },
  {
    icon: <Link2 size={32} />,
    title: "Traceable Supply",
    desc: "Every jar can be traced back to the specific forest zone and collector who harvested it."
  },
  {
    icon: <Heart size={32} />,
    title: "Community Support",
    desc: "A portion of profits goes towards education and healthcare for collector families."
  }
];

const WhyChooseUs = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });

  return (
    <section className="section why-choose-us" ref={ref}>
      <div className="container">
        <div className="section-header">
          <span className="section-subtitle">THE DIFFERENCE</span>
          <h2>Why Choose Our Honey</h2>
          <div className="gold-divider"></div>
        </div>

        <div className="features-grid">
          {features.map((feature, idx) => (
            <motion.div 
              key={idx}
              className="feature-card glass-card"
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
            >
              <div className="feature-icon">{feature.icon}</div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-desc">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;
