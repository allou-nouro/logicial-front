import React from 'react';
import { useTranslation } from 'react-i18next';
import { FiChevronUp, FiChevronDown, FiChevronsUp } from 'react-icons/fi';
import Loader from '../Loader';
import './Table.css';

function Table({
  columns = [],
  data = [],
  loading = false,
  emptyText,
  sortBy,
  sortOrder,
  onSort,
  keyExtractor = (item, index) => index,
  className = '',
  onRowClick,
}) {
  const { t } = useTranslation();
  const emptyLabel = emptyText || t('common.noData');
  const loadingLabel = t('common.loading');

  const renderSortIcon = (accessor) => {
    if (sortBy !== accessor) {
      return <FiChevronsUp className="sort-icon inactive" />;
    }
    return sortOrder === 'asc' ? (
      <FiChevronUp className="sort-icon active" />
    ) : (
      <FiChevronDown className="sort-icon active" />
    );
  };

  if (loading) {
    return (
      <div className="data-table-wrapper">
        <div className="table-loading">
          <Loader size="md" text={loadingLabel} />
        </div>
      </div>
    );
  }

  if (!data.length) {
    return (
      <div className="data-table-wrapper">
        <div className="table-empty">
          <p>{emptyLabel}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`data-table-wrapper ${className}`}>
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.accessor || col.key}
                className={col.sortable ? 'sortable' : ''}
                style={col.width ? { width: col.width } : undefined}
                onClick={() => col.sortable && onSort?.(col.accessor)}
              >
                <div className="th-content">
                  {col.header}
                  {col.sortable && renderSortIcon(col.accessor)}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((item, index) => (
            <tr
              key={keyExtractor(item, index)}
              onClick={() => onRowClick?.(item)}
              style={{ cursor: onRowClick ? 'pointer' : undefined }}
            >
              {columns.map((col) => (
                <td key={col.accessor || col.key}>
                  {col.render
                    ? col.render(item, index)
                    : item[col.accessor]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Table;
