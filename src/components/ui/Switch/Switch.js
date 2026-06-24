import React from 'react';
import './Switch.css';

function Switch({ label, checked, onChange, disabled = false, className = '' }) {
  return (
    <label
      className={`switch ${disabled ? 'switch-disabled' : ''} ${className}`}
    >
      <div className={`switch-track ${checked ? 'switch-on' : ''}`}>
        <div className={`switch-thumb ${checked ? 'switch-thumb-on' : ''}`} />
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          disabled={disabled}
          className="switch-input"
        />
      </div>
      {label && <span className="switch-label">{label}</span>}
    </label>
  );
}

export default Switch;
