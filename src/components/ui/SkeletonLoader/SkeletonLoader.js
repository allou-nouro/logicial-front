import React from 'react';
import './SkeletonLoader.css';

function SkeletonLoader({ type = 'text', width, height, count = 1, className = '' }) {
  const items = Array.from({ length: count }, (_, i) => i);

  return (
    <div className={`skeleton-group ${className}`}>
      {items.map((i) => (
        <div
          key={i}
          className={`skeleton skeleton-${type}`}
          style={{ width, height }}
        />
      ))}
    </div>
  );
}

function SkeletonTable({ rows = 5, columns = 4 }) {
  return (
    <div className="skeleton-table">
      <div className="skeleton-table-header">
        {Array.from({ length: columns }, (_, i) => (
          <div key={i} className="skeleton skeleton-cell" />
        ))}
      </div>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="skeleton-table-row">
          {Array.from({ length: columns }, (_, j) => (
            <div key={j} className="skeleton skeleton-cell" />
          ))}
        </div>
      ))}
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="skeleton-card">
      <div className="skeleton skeleton-image" />
      <div className="skeleton-card-body">
        <div className="skeleton skeleton-title" />
        <div className="skeleton skeleton-text" />
        <div className="skeleton skeleton-text short" />
      </div>
    </div>
  );
}

export { SkeletonLoader, SkeletonTable, SkeletonCard };
export default SkeletonLoader;
