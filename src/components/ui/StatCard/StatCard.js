import React from 'react';
import './StatCard.css';

function StatCard({ title, value, icon, trend, trendValue, color = 'primary', className = '' }) {
  return (
    <div className={`stat-card stat-${color} ${className}`}>
      <div className="stat-card-content">
        <div className="stat-card-info">
          <span className="stat-card-title">{title}</span>
          <span className="stat-card-value">{value}</span>
          {trend && (
            <span className={`stat-card-trend trend-${trend}`}>
              {trend === 'up' ? '↑' : '↓'} {trendValue}
            </span>
          )}
        </div>
        {icon && <div className="stat-card-icon">{icon}</div>}
      </div>
    </div>
  );
}

export default StatCard;
