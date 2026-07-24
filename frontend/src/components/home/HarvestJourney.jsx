import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import './HarvestJourney.css';

const steps = [
  { title: "The Journey Begins", desc: "Mouyals travel by small wooden boats deep into the creeks of the Sundarbans.", icon: "🚣🏽" },
  { title: "Seeking Permission", desc: "Prayers are offered to Banbibi, the forest goddess, for protection.", icon: "🙏" },
  { title: "Tracking the Bees", desc: "Following the flight path of bees to locate the wild Apis dorsata hives.", icon: "🐝" },
  { title: "Traditional Smoke", desc: "Using green leaves to create gentle smoke that temporarily calms the bees without harm.", icon: "💨" },
  { title: "Careful Extraction", desc: "Harvesting only the honey-filled section, leaving the brood and pollen intact.", icon: "🍯" },
  { title: "Natural Filtering", desc: "Honey is filtered through clean cotton cloth to remove wax and debris.", icon: "🏺" },
  { title: "Direct to You", desc: "Packaged carefully and shipped directly from the local communities.", icon: "📦" }
];

const HarvestJourney = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.1 });

  return (
    <section className="section harvest-journey" ref={ref}>
      <div className="container">
        <div className="section-header">
          <span className="section-subtitle">THE PROCESS</span>
          <h2>The Harvest Journey</h2>
          <div className="gold-divider"></div>
        </div>

        <div className="timeline">
          {steps.map((step, idx) => (
            <motion.div 
              key={idx}
              className={`timeline-item ${idx % 2 === 0 ? 'left' : 'right'}`}
              initial={{ opacity: 0, y: 50 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
              transition={{ duration: 0.6, delay: idx * 0.15 }}
            >
              <div className="timeline-content">
                <div className="timeline-icon">{step.icon}</div>
                <h3 className="timeline-title">{step.title}</h3>
                <p className="timeline-desc">{step.desc}</p>
              </div>
              <div className="timeline-dot"></div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HarvestJourney;
