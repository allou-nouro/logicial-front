import React from 'react';
import './Card.css';

function Card({ children, className = '', padding = true, onClick }) {
  return (
    <div
      className={`card ${padding ? 'card-padded' : ''} ${onClick ? 'card-clickable' : ''} ${className}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {children}
    </div>
  );
}

export default Card;
