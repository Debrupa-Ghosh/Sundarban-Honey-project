import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Quote } from 'lucide-react';
import './OurStory.css';

const OurStory = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });

  return (
    <section className="section our-story" ref={ref}>
      <div className="container">
        <div className="story-content">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
            transition={{ duration: 0.8 }}
          >
            <span className="section-subtitle text-center">OUR HERITAGE</span>
            <h2 className="text-center text-white">The Story of Mouyals</h2>
            <div className="gold-divider"></div>
          </motion.div>

          <div className="story-text-container">
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              The Mouyals are the traditional honey gatherers of the Sundarbans. For generations, these brave men have ventured into the dense mangrove forests during the peak flowering season, risking their lives among tigers, crocodiles, and venomous snakes to bring back nature's purest gold.
            </motion.p>
            
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              Armed only with traditional tools, deeply held beliefs, and generations of inherited knowledge, they chant ancient mantras to 'Banbibi'—the guardian deity of the forest—seeking protection before they set foot on the muddy banks.
            </motion.p>

            <motion.div 
              className="story-quote"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              <Quote className="quote-icon" size={40} />
              <blockquote>
                "We don't take all the honey from a hive. We leave enough for the bees to survive and rebuild. The forest is our mother, and we only take what she willingly gives."
              </blockquote>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default OurStory;
