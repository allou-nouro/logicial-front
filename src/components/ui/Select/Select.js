import React, { forwardRef } from 'react';
import { FiChevronDown } from 'react-icons/fi';
import './Select.css';

const Select = forwardRef(function Select(
  { label, error, options = [], placeholder, fullWidth = true, className = '', id, ...props },
  ref
) {
  const selectId = id || `select-${Math.random().toString(36).substr(2, 9)}`;
  const classes = [
    'select-wrapper',
    fullWidth ? 'select-full' : '',
    error ? 'select-error' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="form-group">
      {label && (
        <label htmlFor={selectId} className="form-label">
          {label}
        </label>
      )}
      <div className={classes}>
        <select ref={ref} id={selectId} className="select-field" {...props}>
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <FiChevronDown className="select-arrow" />
      </div>
      {error && <span className="form-error">{error}</span>}
    </div>
  );
});

export default Select;
