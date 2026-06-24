import React, { forwardRef } from 'react';
import { useTranslation } from 'react-i18next';
import { FiSearch, FiX } from 'react-icons/fi';
import './SearchInput.css';

const SearchInput = forwardRef(function SearchInput(
  { value, onChange, onClear, placeholder, className = '', ...props },
  ref
) {
  const { t } = useTranslation();
  const ph = placeholder || t('common.search');

  return (
    <div className={`search-input ${className}`}>
      <FiSearch className="search-input-icon" />
      <input
        ref={ref}
        type="text"
        className="search-input-field"
        value={value}
        onChange={onChange}
        placeholder={ph}
        {...props}
      />
      {value && (
        <button type="button" className="search-input-clear" onClick={onClear}>
          <FiX />
        </button>
      )}
    </div>
  );
});

export default SearchInput;
