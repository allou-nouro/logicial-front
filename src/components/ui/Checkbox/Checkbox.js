import React from 'react';
import { FiCheck } from 'react-icons/fi';
import './Checkbox.css';

function Checkbox({ label, checked, onChange, id, disabled = false, className = '' }) {
  const checkboxId = id || `checkbox-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <label
      className={`checkbox ${disabled ? 'checkbox-disabled' : ''} ${className}`}
      htmlFor={checkboxId}
    >
      <div className={`checkbox-box ${checked ? 'checkbox-checked' : ''}`}>
        {checked && <FiCheck className="checkbox-icon" />}
        <input
          id={checkboxId}
          type="checkbox"
          checked={checked}
          onChange={onChange}
          disabled={disabled}
          className="checkbox-input"
        />
      </div>
      {label && <span className="checkbox-label">{label}</span>}
    </label>
  );
}

export default Checkbox;
