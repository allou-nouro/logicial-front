import React from 'react';
import { FiLoader } from 'react-icons/fi';
import './Loader.css';

function Loader({ size = 'md', text = '', className = '' }) {
  return (
    <div className={`loader loader-${size} ${className}`}>
      <FiLoader className="loader-spinner" />
      {text && <span className="loader-text">{text}</span>}
    </div>
  );
}

export default Loader;
