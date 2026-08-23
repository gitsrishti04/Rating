import React from 'react';
import { ArrowUp, ArrowDown, ArrowUpDown } from 'lucide-react';

interface SortableHeaderProps {
  label: string;
  field: string;
  currentSortBy: string;
  currentSortOrder: 'asc' | 'desc';
  onSort: (field: string) => void;
  align?: 'left' | 'center' | 'right';
}

export const SortableHeader: React.FC<SortableHeaderProps> = ({
  label,
  field,
  currentSortBy,
  currentSortOrder,
  onSort,
  align = 'left',
}) => {
  const isActive = currentSortBy === field;

  return (
    <th
      className="sortable"
      onClick={() => onSort(field)}
      style={{ textAlign: align }}
      title={`Click to sort by ${label}`}
    >
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
        <span>{label}</span>
        <span className="sort-icon-group">
          {isActive ? (
            currentSortOrder === 'asc' ? (
              <ArrowUp size={14} color="#818cf8" strokeWidth={2.5} />
            ) : (
              <ArrowDown size={14} color="#818cf8" strokeWidth={2.5} />
            )
          ) : (
            <ArrowUpDown size={13} color="#475569" />
          )}
        </span>
      </div>
    </th>
  );
};
