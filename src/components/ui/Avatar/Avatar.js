import React from 'react';
import { FiUser } from 'react-icons/fi';
import './Avatar.css';

function Avatar({ src, alt = '', name = '', size = 'md', className = '' }) {
  const initials = name
    ? name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : '';

  return (
    <div className={`avatar avatar-${size} ${className}`}>
      {src ? (
        <img src={src} alt={alt} className="avatar-img" />
      ) : initials ? (
        <span className="avatar-initials">{initials}</span>
      ) : (
        <FiUser className="avatar-icon" />
      )}
    </div>
  );
}

export default Avatar;
