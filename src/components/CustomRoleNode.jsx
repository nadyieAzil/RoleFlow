import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';

export const CustomRoleNode = memo(({ data, selected }) => {
  const {
    id,
    title,
    department,
    occupant,
    flagged,
    isSearchMatch,
    isDeptMatch = true,
    onClick,
  } = data;

  const isDimmed = !isDeptMatch && !isSearchMatch;

  // Department colors matching reference
  const getDeptTheme = (dept, roleId) => {
    if (roleId === 'r1') {
      return { color: '#0369a1', bg: '#e0f2fe', border: '#bae6fd' };
    }
    if (roleId === 'r2') {
      return { color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' };
    }
    const d = (dept || '').toLowerCase();
    if (d.includes('product') || d.includes('design')) {
      return { color: '#ea580c', bg: '#fff7ed', border: '#fed7aa' };
    }
    if (d.includes('engineer') || d.includes('tech')) {
      return { color: '#dc2626', bg: '#fef2f2', border: '#fecaca' };
    }
    if (d.includes('payment') || d.includes('platform')) {
      return { color: '#475569', bg: '#f8fafc', border: '#e2e8f0' };
    }
    if (d.includes('merchant') || d.includes('operation')) {
      return { color: '#0891b2', bg: '#ecfeff', border: '#a5f3fc' };
    }
    return { color: '#0284c7', bg: '#f0f9ff', border: '#bae6fd' };
  };

  const theme = getDeptTheme(department, id);

  return (
    <div
      className={`role-card-node ${selected ? 'selected' : ''} ${
        isSearchMatch ? 'search-match' : ''
      } ${isDimmed ? 'dimmed' : ''}`}
      onClick={() => onClick && onClick(id)}
    >
      <Handle
        type="target"
        position={Position.Top}
        style={{
          background: '#0284c7',
          width: 6,
          height: 6,
          border: '1.5px solid #ffffff',
        }}
      />

      {/* Top Row: Department Tag + ID */}
      <div className="card-top-row">
        <span
          className="card-dept-tag"
          style={{
            color: theme.color,
            backgroundColor: theme.bg,
            border: `1px solid ${theme.border}`,
            padding: '1px 6px',
            borderRadius: '4px',
            fontWeight: 700,
            fontSize: '0.66rem',
          }}
        >
          {department}
        </span>
        <span className="card-role-id">ID: {id}</span>
      </div>

      {/* Title */}
      <div className="card-title" title={title}>
        {title}
      </div>

      {/* Occupant Row */}
      <div className="card-occupant-row">
        <div className="card-avatar">
          {occupant?.avatar ? (
            <img
              src={occupant.avatar}
              alt={occupant.name}
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          ) : (
            <span>{occupant?.initials || (occupant?.name ? occupant.name[0] : 'V')}</span>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flex: 1 }}>
          <span className="card-occupant-name">
            {occupant ? occupant.name : 'Vacant Position'}
          </span>
          <span className={occupant ? 'status-dot-active' : 'status-dot-vacant'}>
            ● {occupant ? 'Active Occupant' : 'Position Vacant'}
          </span>
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        style={{
          background: '#0284c7',
          width: 6,
          height: 6,
          border: '1.5px solid #ffffff',
        }}
      />
    </div>
  );
});

CustomRoleNode.displayName = 'CustomRoleNode';
export default CustomRoleNode;
