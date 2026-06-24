import React, { forwardRef } from 'react';
import './Input.css';

const Input = forwardRef(function Input(
  {
    label,
    error,
    hint,
    icon,
    type = 'text',
    fullWidth = true,
    className = '',
    id,
    ...props
  },
  ref
) {
  const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;
  const classes = [
    'input-wrapper',
    fullWidth ? 'input-full' : '',
    error ? 'input-error' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="form-group">
      {label && (
        <label htmlFor={inputId} className="form-label">
          {label}
        </label>
      )}
      <div className={classes}>
        {icon && <span className="input-icon">{icon}</span>}
        <input
          ref={ref}
          id={inputId}
          type={type}
          className="input-field"
          {...props}
        />
      </div>
      {error && <span className="form-error">{error}</span>}
      {hint && !error && <span className="form-hint">{hint}</span>}
    </div>
  );
});

export default Input;
