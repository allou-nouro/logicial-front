import React from 'react';
import { useTranslation } from 'react-i18next';
import { FiGrid, FiList } from 'react-icons/fi';
import './ViewToggle.css';

function ViewToggle({ value, onChange }) {
  const { t } = useTranslation();

  return (
    <div className="view-toggle">
      <button
        className={`view-toggle-btn ${value === 'table' ? 'active' : ''}`}
        onClick={() => onChange('table')}
        title={t('common.table')}
      >
        <FiList size={16} />
      </button>
      <button
        className={`view-toggle-btn ${value === 'card' ? 'active' : ''}`}
        onClick={() => onChange('card')}
        title={t('common.card')}
      >
        <FiGrid size={16} />
      </button>
    </div>
  );
}

export default ViewToggle;
