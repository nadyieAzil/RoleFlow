import React, { useState } from 'react';
import {
  X,
  User,
  Briefcase,
  GitBranch,
  Calendar,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';

export default function NodeInspector({
  selectedNode,
  allNodes = [],
  historyByRole = {},
  historyByPerson = {},
  onClose,
  onSelectNode,
  onHighlightConnection,
}) {
  const [activeTab, setActiveTab] = useState('roleHistory');

  if (!selectedNode) return null;

  const roleEvents = historyByRole[selectedNode.id] || [];
  const occupantEvents =
    selectedNode.occupant?.id && historyByPerson[selectedNode.occupant.id]
      ? historyByPerson[selectedNode.occupant.id]
      : [];

  // Find manager node
  const managerNode = selectedNode.reportsToRoleId
    ? allNodes.find((n) => n.id === selectedNode.reportsToRoleId)
    : null;

  // Find direct subordinates
  const directSubordinates = allNodes.filter(
    (n) => n.reportsToRoleId === selectedNode.id
  );

  return (
    <aside className="inspector-drawer">
      {/* Header */}
      <div className="inspector-header">
        <div className="inspector-header-title">
          <Briefcase size={20} className="text-primary" />
          <span>Role & Talent Dossier</span>
        </div>
        <button className="close-btn" onClick={onClose} title="Close Inspector">
          <X size={18} />
        </button>
      </div>

      {/* Tabs */}
      <div className="inspector-tabs">
        <button
          className={`inspector-tab-btn ${activeTab === 'roleHistory' ? 'active' : ''}`}
          onClick={() => setActiveTab('roleHistory')}
        >
          Role History ({roleEvents.length})
        </button>
        {selectedNode.occupant && (
          <button
            className={`inspector-tab-btn ${activeTab === 'personHistory' ? 'active' : ''}`}
            onClick={() => setActiveTab('personHistory')}
          >
            Career Journey ({occupantEvents.length})
          </button>
        )}
        <button
          className={`inspector-tab-btn ${activeTab === 'hierarchy' ? 'active' : ''}`}
          onClick={() => setActiveTab('hierarchy')}
        >
          Hierarchy
        </button>
      </div>

      {/* Body Content */}
      <div className="inspector-body">
        {/* Role Identity Card */}
        <div className="inspector-card">
          <div className="inspector-card-title">
            <Briefcase size={14} />
            <span>Position Overview</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 800, color: '#0f172a' }}>
              {selectedNode.title}
            </h3>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <span className="dept-badge">{selectedNode.department}</span>
              <span
                style={{
                  fontSize: '0.75rem',
                  padding: '3px 8px',
                  borderRadius: '6px',
                  backgroundColor: '#f1f5f9',
                  color: '#475569',
                  fontFamily: 'monospace',
                }}
              >
                ID: {selectedNode.id}
              </span>
            </div>

            {selectedNode.flagged && (
              <div
                style={{
                  marginTop: '6px',
                  padding: '10px 12px',
                  backgroundColor: '#fef2f2',
                  border: '1px solid #fecaca',
                  borderRadius: '8px',
                  color: '#b91c1c',
                  fontSize: '0.8125rem',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px',
                }}
              >
                <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>{selectedNode.flagReason || 'Integrity anomaly detected.'}</span>
              </div>
            )}
          </div>
        </div>

        {/* Current Occupant Card */}
        <div className="inspector-card">
          <div className="inspector-card-title">
            <User size={14} />
            <span>Current Occupant</span>
          </div>

          {selectedNode.occupant ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div
                className="occupant-avatar"
                style={{ width: '48px', height: '48px', fontSize: '1rem' }}
              >
                {selectedNode.occupant.avatar ? (
                  <img
                    src={selectedNode.occupant.avatar}
                    alt={selectedNode.occupant.name}
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                ) : (
                  <span>{selectedNode.occupant.initials}</span>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <strong style={{ fontSize: '1rem', color: '#0f172a' }}>
                  {selectedNode.occupant.name}
                </strong>
                <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                  ID: {selectedNode.occupant.id}
                </span>

                <button
                  className="btn btn-accent-blue btn-sm"
                  style={{ marginTop: '8px', width: 'fit-content' }}
                  onClick={() =>
                    onHighlightConnection &&
                    onHighlightConnection({
                      roleId: selectedNode.id,
                      personId: selectedNode.occupant.id,
                    })
                  }
                >
                  <Sparkles size={13} />
                  <span>Highlight on Chart</span>
                </button>
              </div>
            </div>
          ) : (
            <div
              style={{
                padding: '14px',
                backgroundColor: '#f8fafc',
                borderRadius: '8px',
                textAlign: 'center',
                color: '#64748b',
                fontStyle: 'italic',
                fontSize: '0.875rem',
              }}
            >
              No active occupant assigned. Position is currently vacant.
            </div>
          )}
        </div>

        {/* Tab Content: Role History */}
        {activeTab === 'roleHistory' && (
          <div className="inspector-card">
            <div className="inspector-card-title">
              <Calendar size={14} />
              <span>Role Delta Events Ledger</span>
            </div>

            {roleEvents.length > 0 ? (
              <div className="timeline-list">
                {roleEvents.map((ev, i) => (
                  <div
                    key={ev.eventId || i}
                    className={`timeline-item ${ev.isConflict ? 'is-conflict' : ''}`}
                  >
                    <div className="timeline-dot" />
                    <div className="timeline-date">{ev.timestamp}</div>
                    <span className="timeline-type-pill">
                      {ev.type.replace(/_/g, ' ')}
                    </span>
                    <p className="timeline-desc">
                      {ev.description || 'Structural update applied.'}
                    </p>
                    {ev.isConflict && (
                      <div
                        style={{
                          fontSize: '0.72rem',
                          color: '#b91c1c',
                          marginTop: '4px',
                          fontWeight: 600,
                        }}
                      >
                        ⚠️ {ev.conflictReason}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ fontSize: '0.8125rem', color: '#64748b' }}>
                No events recorded for this role.
              </p>
            )}
          </div>
        )}

        {/* Tab Content: Person Career Journey */}
        {activeTab === 'personHistory' && selectedNode.occupant && (
          <div className="inspector-card">
            <div className="inspector-card-title">
              <User size={14} />
              <span>Employee Trajectory ({selectedNode.occupant.name})</span>
            </div>

            {occupantEvents.length > 0 ? (
              <div className="timeline-list">
                {occupantEvents.map((ev, i) => (
                  <div key={ev.eventId || i} className="timeline-item">
                    <div className="timeline-dot" />
                    <div className="timeline-date">{ev.timestamp}</div>
                    <span className="timeline-type-pill">
                      {ev.type.replace(/_/g, ' ')}
                    </span>
                    <p className="timeline-desc">
                      {ev.description || 'Employee milestone recorded.'}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ fontSize: '0.8125rem', color: '#64748b' }}>
                No historical events recorded for this employee.
              </p>
            )}
          </div>
        )}

        {/* Tab Content: Hierarchy */}
        {activeTab === 'hierarchy' && (
          <div className="inspector-card">
            <div className="inspector-card-title">
              <GitBranch size={14} />
              <span>Reporting Line & Team</span>
            </div>

            {/* Direct Manager */}
            <div style={{ marginBottom: '14px' }}>
              <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '6px', fontWeight: 600 }}>
                REPORTS DIRECTLY TO:
              </div>
              {managerNode ? (
                <div
                  onClick={() => onSelectNode && onSelectNode(managerNode.id)}
                  style={{
                    padding: '8px 12px',
                    backgroundColor: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <strong style={{ fontSize: '0.875rem', color: '#0f172a' }}>
                      {managerNode.title}
                    </strong>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                      {managerNode.occupant?.name || 'Vacant'}
                    </div>
                  </div>
                  <ChevronRight size={16} color="#94a3b8" />
                </div>
              ) : (
                <span style={{ fontSize: '0.8125rem', color: '#64748b', fontStyle: 'italic' }}>
                  Root Executive / Top of reporting tree.
                </span>
              )}
            </div>

            {/* Direct Subordinates */}
            <div>
              <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '6px', fontWeight: 600 }}>
                DIRECT SUBORDINATES ({directSubordinates.length}):
              </div>
              {directSubordinates.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {directSubordinates.map((sub) => (
                    <div
                      key={sub.id}
                      onClick={() => onSelectNode && onSelectNode(sub.id)}
                      style={{
                        padding: '8px 12px',
                        backgroundColor: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div>
                        <strong style={{ fontSize: '0.8125rem', color: '#0f172a' }}>
                          {sub.title}
                        </strong>
                        <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                          {sub.occupant?.name || 'Vacant'}
                        </div>
                      </div>
                      <ChevronRight size={14} color="#94a3b8" />
                    </div>
                  ))}
                </div>
              ) : (
                <span style={{ fontSize: '0.8125rem', color: '#64748b', fontStyle: 'italic' }}>
                  No direct reports.
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
