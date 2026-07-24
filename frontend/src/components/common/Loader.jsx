import React from 'react';
import './Loader.css';

const Loader = ({ fullScreen = false }) => {
  return (
    <div className={`loader-container ${fullScreen ? 'loader-fullscreen' : ''}`}>
      <div className="loader-spinner">
        <svg viewBox="0 0 60 103.92" className="loader-hexagon">
          <path d="M30 0l30 17.32v34.64L30 69.28 0 51.96V17.32L30 0z" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
      </div>
    </div>
  );
};

export default Loader;
