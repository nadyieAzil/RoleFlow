import React, { useState, useMemo } from 'react';
import {
  X,
  GitCompare,
  TrendingUp,
  Award,
  ArrowRight,
  Sparkles,
  Building,
  User,
  Clock,
  CheckCircle2,
  Calendar,
  Layers,
  ChevronRight,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { getOrgStateAtDate } from '../../lib/reducer.js';
import setelLogo from '../assets/setel-logo.png';

export default function DiffCompareModal({
  isOpen,
  onClose,
  dataset = {},
  availableDates = [],
  currentDate = '2026-05-18',
  departmentsList = [],
}) {
  const [dateA, setDateA] = useState(availableDates[0] || '2024-06-01');
  const [dateB, setDateB] = useState(currentDate || availableDates[availableDates.length - 1] || '2026-05-18');
  const [selectedDept, setSelectedDept] = useState('ALL');

  // Build department lookup map (id -> name)
  const deptMap = useMemo(() => {
    const map = new Map();
    (dataset.departments || []).forEach((d) => {
      map.set(d.id, d.name);
    });
    return map;
  }, [dataset.departments]);

  // Helper to resolve role's department name
  const getRoleDepartment = (roleId) => {
    const role = (dataset.roles || []).find((r) => r.id === roleId);
    if (!role) return 'Setel';
    if (role.department) return role.department;
    if (role.departmentId && deptMap.has(role.departmentId)) {
      return deptMap.get(role.departmentId);
    }
    return 'Setel';
  };

  // Compute Org State at Date A and Date B
  const stateA = useMemo(() => {
    return getOrgStateAtDate(dataset, dateA);
  }, [dataset, dateA]);

  const stateB = useMemo(() => {
    return getOrgStateAtDate(dataset, dateB);
  }, [dataset, dateB]);

  // Compute department-scoped headcount
  const headcountA = useMemo(() => {
    if (selectedDept === 'ALL') return stateA.activeCount;
    return stateA.nodes.filter(
      (n) => n.occupant && n.department?.toLowerCase() === selectedDept.toLowerCase()
    ).length;
  }, [stateA, selectedDept]);

  const headcountB = useMemo(() => {
    if (selectedDept === 'ALL') return stateB.activeCount;
    return stateB.nodes.filter(
      (n) => n.occupant && n.department?.toLowerCase() === selectedDept.toLowerCase()
    ).length;
  }, [stateB, selectedDept]);

  // Compute delta events occurring strictly between dateA and dateB
  const deltaEvents = useMemo(() => {
    const minDate = dateA < dateB ? dateA : dateB;
    const maxDate = dateA < dateB ? dateB : dateA;

    const events = (dataset.timelineEvents || []).filter((e) => {
      const isTimeInRange = e.timestamp > minDate && e.timestamp <= maxDate;
      if (!isTimeInRange) return false;

      if (selectedDept === 'ALL') return true;

      // Filter by resolved department
      const eventDept = getRoleDepartment(e.roleId);
      return eventDept.toLowerCase() === selectedDept.toLowerCase();
    });

    return events.sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  }, [dataset, dateA, dateB, selectedDept, deptMap]);

  // Classified counts
  const newRolesCount = useMemo(() => {
    return deltaEvents.filter((e) => e.type === 'ROLE_CREATED' || e.type === 'ROLE_SPLIT').length;
  }, [deltaEvents]);

  const promotionsCount = useMemo(() => {
    return deltaEvents.filter((e) => e.type === 'PERSON_PROMOTION').length;
  }, [deltaEvents]);

  const transfersCount = useMemo(() => {
    return deltaEvents.filter((e) => e.type === 'DEPARTMENT_TRANSFER').length;
  }, [deltaEvents]);

  if (!isOpen) return null;

  const handlePrintDiff = () => {
    window.print();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-dialog diff-modal-dialog"
        id="printable-diff-sheet"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Printable Header (Visible strictly when printing as PDF) */}
        <div className="diff-print-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <img src={setelLogo} alt="Setel Logo" style={{ height: '36px', objectFit: 'contain' }} />
            <div>
              <h1 style={{ fontSize: '1.15rem', fontWeight: 900, color: '#0f172a', margin: 0 }}>
                SETEL VENTURES SDN BHD
              </h1>
              <div style={{ fontSize: '0.7rem', color: '#64748b' }}>
                RoleFlow Organizational Snapshot Diff & Structural Evolution Memo
              </div>
            </div>
          </div>
          <div style={{ textAlign: 'right', fontSize: '0.7rem', color: '#475569' }}>
            <div style={{ fontWeight: 800, color: '#0284c7', textTransform: 'uppercase' }}>
              OFFICIAL AUDIT MEMORANDUM
            </div>
            <div><strong>Baseline Date A:</strong> {dateA}</div>
            <div><strong>Comparison Date B:</strong> {dateB}</div>
            <div><strong>Department Scope:</strong> {selectedDept === 'ALL' ? 'Entire Organization' : selectedDept}</div>
          </div>
        </div>

        {/* Modal Header */}
        <div className="modal-header">
          <div className="modal-title-group">
            <div className="modal-icon-badge" style={{ backgroundColor: '#f0f9ff', color: '#0284c7' }}>
              <GitCompare size={18} />
            </div>
            <div>
              <h2 className="modal-title">Organizational Snapshot Diff & Evolution Review</h2>
              <p className="modal-subtitle">
                Executive comparative audit of structural shifts, promotions, transfers, and headcount delta.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={handlePrintDiff}
              title="Print Diff Summary Memo"
              style={{ fontSize: '0.75rem', padding: '6px 12px' }}
            >
              <Printer size={13} />
              <span>Print Memo</span>
            </button>
            <button
              type="button"
              className="btn btn-ghost modal-close-btn"
              onClick={onClose}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Modal Controls: Date A vs Date B + Dept filter */}
        <div className="diff-controls-bar">
          <div className="diff-date-selector-group">
            <div className="diff-date-picker-box">
              <label className="diff-select-label">BASELINE SNAPSHOT (DATE A)</label>
              <div className="diff-select-input-wrapper">
                <Calendar size={13} color="#0284c7" />
                <select value={dateA} onChange={(e) => setDateA(e.target.value)}>
                  {availableDates.map((d) => (
                    <option key={`a-${d}`} value={d}>
                      {d} {d === availableDates[0] ? '(Initial Baseline)' : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="diff-arrow-indicator">
              <ArrowRight size={18} color="#0284c7" />
            </div>

            <div className="diff-date-picker-box">
              <label className="diff-select-label">COMPARISON SNAPSHOT (DATE B)</label>
              <div className="diff-select-input-wrapper">
                <Calendar size={13} color="#16a34a" />
                <select value={dateB} onChange={(e) => setDateB(e.target.value)}>
                  {availableDates.map((d) => (
                    <option key={`b-${d}`} value={d}>
                      {d} {d === availableDates[availableDates.length - 1] ? '(Current Date)' : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Department Filter */}
          <div className="diff-dept-picker-box">
            <label className="diff-select-label">FILTER DEPARTMENT</label>
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="diff-dept-select"
            >
              <option value="ALL">All Departments (Entire Organization)</option>
              {departmentsList.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Top Executive Delta KPI Summary */}
        <div className="diff-metrics-grid">
          <div className="diff-kpi-card">
            <div className="diff-kpi-label">TOTAL DELTAS RECORDED</div>
            <div className="diff-kpi-val" style={{ color: '#0369a1' }}>
              {deltaEvents.length} Events
            </div>
            <div className="diff-kpi-sub">
              {selectedDept === 'ALL' ? 'Entire Organization' : selectedDept}
            </div>
          </div>

          <div className="diff-kpi-card">
            <div className="diff-kpi-label">NET HEADCOUNT GROWTH</div>
            <div className="diff-kpi-val" style={{ color: '#059669' }}>
              {headcountA} → {headcountB}
              <span className="diff-kpi-badge" style={{ color: '#15803d', backgroundColor: '#f0fdf4' }}>
                {headcountB >= headcountA ? `+${headcountB - headcountA}` : `${headcountB - headcountA}`}
              </span>
            </div>
            <div className="diff-kpi-sub">Active filled positions</div>
          </div>

          <div className="diff-kpi-card">
            <div className="diff-kpi-label">NEW POSITIONS CREATED</div>
            <div className="diff-kpi-val" style={{ color: '#16a34a' }}>
              +{newRolesCount} Roles
            </div>
            <div className="diff-kpi-sub">Organizational expansions</div>
          </div>

          <div className="diff-kpi-card">
            <div className="diff-kpi-label">PROMOTIONS EXECUTED</div>
            <div className="diff-kpi-val" style={{ color: '#7c3aed' }}>
              {promotionsCount} Promotions
            </div>
            <div className="diff-kpi-sub">Internal talent advancements</div>
          </div>

          <div className="diff-kpi-card">
            <div className="diff-kpi-label">MOBILITY TRANSFERS</div>
            <div className="diff-kpi-val" style={{ color: '#ea580c' }}>
              {transfersCount} Transfers
            </div>
            <div className="diff-kpi-sub">Cross-department moves</div>
          </div>
        </div>

        {/* Main Diff Content: Side-by-Side Snapshot Comparison & Change Ledger */}
        <div className="diff-modal-body">
          {/* Section: Chronological Structural Evolution Ledger */}
          <div className="diff-section-card">
            <div className="diff-section-header">
              <div>
                <h3 className="diff-section-title">
                  Chronological Evolution Ledger ({deltaEvents.length} Milestones)
                  {selectedDept !== 'ALL' && ` — ${selectedDept}`}
                </h3>
                <p className="diff-section-desc">
                  Every recorded promotion, transfer, role instantiation, and reporting shift occurred during the selected period.
                </p>
              </div>
              <span className="badge-verified">
                <ShieldCheck size={14} />
                <span>Audit Verified</span>
              </span>
            </div>

            {deltaEvents.length > 0 ? (
              <div className="diff-timeline-list">
                {deltaEvents.map((event, idx) => {
                  const roleObj = (dataset.roles || []).find((r) => r.id === event.roleId);
                  const personObj = (dataset.people || []).find((p) => p.id === event.occupantId);
                  const deptName = getRoleDepartment(event.roleId);

                  const isPromotion = event.type === 'PERSON_PROMOTION';
                  const isTransfer = event.type === 'DEPARTMENT_TRANSFER';
                  const isNewRole = event.type === 'ROLE_CREATED' || event.type === 'ROLE_SPLIT';

                  return (
                    <div key={idx} className="diff-event-card">
                      <div className="diff-event-left">
                        <span className="diff-event-date">{event.timestamp}</span>
                        <span
                          className="diff-event-pill"
                          style={{
                            backgroundColor: isPromotion
                              ? '#f0fdf4'
                              : isTransfer
                              ? '#f5f3ff'
                              : '#f0f9ff',
                            color: isPromotion
                              ? '#15803d'
                              : isTransfer
                              ? '#6d28d9'
                              : '#0369a1',
                            borderColor: isPromotion
                              ? '#bbf7d0'
                              : isTransfer
                              ? '#ddd6fe'
                              : '#bae6fd',
                          }}
                        >
                          {event.type.replace(/_/g, ' ')}
                        </span>
                      </div>

                      <div className="diff-event-center">
                        <div className="diff-event-title-row">
                          <strong className="diff-event-role">
                            {roleObj ? roleObj.title : `Role ${event.roleId}`}
                          </strong>
                          <span className="diff-event-dept">
                            {deptName}
                          </span>
                        </div>

                        <p className="diff-event-narrative">{event.description}</p>

                        <div className="diff-event-meta-row">
                          {personObj && (
                            <div className="diff-person-tag">
                              <User size={12} color="#0284c7" />
                              <span>{personObj.name} ({personObj.id})</span>
                            </div>
                          )}
                          <div className="diff-reporting-tag">
                            <span>Reporting Line: {event.reportsToRoleId ? `Role ${event.reportsToRoleId}` : 'Executive Apex'}</span>
                          </div>
                        </div>
                      </div>

                      <div className="diff-event-badge-tag">
                        <span>Event #{idx + 1}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="diff-empty-state">
                <CheckCircle2 size={32} color="#10b981" />
                <h4>Zero Structural Changes in Period</h4>
                <p>No organizational events were recorded between {dateA} and {dateB} for <strong>{selectedDept === 'ALL' ? 'the entire organization' : selectedDept}</strong>.</p>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
            Setel Ventures Sdn Bhd • RoleFlow Evolution Intelligence • Confidential
          </div>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Done & Return to Canvas
          </button>
        </div>
      </div>
    </div>
  );
}
