import React from 'react';
import {
  ShieldAlert,
  X,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';

export default function IntegrityCenterModal({
  isOpen,
  onClose,
  nodes = [],
  currentDate,
  onSelectNode,
}) {
  if (!isOpen) return null;

  const flaggedNodes = nodes.filter((n) => n.flagged);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-dialog"
        style={{ maxWidth: '680px' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="modal-header">
          <div className="modal-title">
            <ShieldAlert size={20} className="text-primary" />
            <span>Organizational Data Integrity & Anomaly Center</span>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="modal-body">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 16px',
              backgroundColor: flaggedNodes.length > 0 ? '#fffbeb' : '#f0fdf4',
              border: `1px solid ${flaggedNodes.length > 0 ? '#fde68a' : '#bbf7d0'}`,
              borderRadius: '8px',
            }}
          >
            <div>
              <strong
                style={{
                  color: flaggedNodes.length > 0 ? '#b45309' : '#15803d',
                  fontSize: '0.9375rem',
                }}
              >
                {flaggedNodes.length > 0
                  ? `${flaggedNodes.length} Data Integrity Anomalies Detected`
                  : 'All Organizational Integrity Checks Passed'}
              </strong>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                Evaluated for active snapshot on <code>{currentDate}</code>
              </div>
            </div>
            {flaggedNodes.length === 0 && <CheckCircle2 size={24} color="#16a34a" />}
          </div>

          {flaggedNodes.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#475569' }}>
                AFFECTED ROLES & ANOMALY DETAILS:
              </div>

              <div
                style={{
                  maxHeight: '340px',
                  overflowY: 'auto',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                }}
              >
                <table className="integrity-table">
                  <thead>
                    <tr>
                      <th>Role & Department</th>
                      <th>Occupant</th>
                      <th>Issue Description</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {flaggedNodes.map((n) => (
                      <tr key={n.id}>
                        <td>
                          <strong>{n.title}</strong>
                          <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                            {n.department} ({n.id})
                          </div>
                        </td>
                        <td>{n.occupant?.name || 'Vacant'}</td>
                        <td>
                          <span style={{ color: '#b91c1c', fontSize: '0.75rem', fontWeight: 600 }}>
                            ⚠️ {n.flagReason || 'Unresolved conflict'}
                          </span>
                        </td>
                        <td>
                          <button
                            className="btn btn-accent-blue btn-sm"
                            onClick={() => {
                              onSelectNode(n.id);
                              onClose();
                            }}
                          >
                            <span>Inspect</span>
                            <ArrowRight size={12} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div
              style={{
                textAlign: 'center',
                padding: '30px 20px',
                color: '#64748b',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <CheckCircle2 size={36} color="#16a34a" />
              <strong style={{ color: '#0f172a' }}>Clean Ledger Integrity</strong>
              <p style={{ fontSize: '0.8125rem', maxWidth: '380px' }}>
                All active roles have valid reporting links, occupant ID references, and no overlapping 14-day conflict events.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
