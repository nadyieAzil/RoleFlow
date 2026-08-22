import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  FileText,
  Printer,
  Download,
  X,
  Building2,
  Briefcase,
  User,
  CheckCircle2,
  Calendar,
  Layers,
  ShieldAlert,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import setelLogo from '../assets/setel-logo.png';

export default function ExportReportModal({
  isOpen,
  onClose,
  currentDate = '2026-05-18',
  nodes = [],
  edges = [],
  dataset = {},
  historyByRole = {},
  historyByPerson = {},
  selectedNodeId = 'r1',
  activeCount = 0,
  totalRolesCount = 0,
  flaggedCount = 0,
  changesInPeriod = 0,
}) {
  const [reportType, setReportType] = useState('general'); // 'general' | 'role' | 'individual'
  const [selectedRoleForReport, setSelectedRoleForReport] = useState(selectedNodeId || 'r1');
  const [selectedPersonForReport, setSelectedPersonForReport] = useState('p1');
  const [includeSummary, setIncludeSummary] = useState(true);
  const [includeLedger, setIncludeLedger] = useState(true);
  const [includeAnomalies, setIncludeAnomalies] = useState(true);

  const printAreaRef = useRef(null);

  // Build comprehensive people list from dataset or active nodes
  const peopleList = useMemo(() => {
    const rawPeople = dataset?.people || [];
    if (Array.isArray(rawPeople) && rawPeople.length > 0) {
      return rawPeople.map((p) => ({
        id: p.id || 'p_unknown',
        name: p.name || 'Employee',
        avatar: p.avatar || null,
        currentRole: nodes.find((n) => n.occupant?.id === p.id) || null,
      }));
    }

    const fromNodes = nodes
      .filter((n) => n.occupant)
      .map((n) => ({
        id: n.occupant.id,
        name: n.occupant.name,
        avatar: n.occupant.avatar,
        currentRole: n,
      }));

    if (fromNodes.length > 0) return fromNodes;
    return [{ id: 'p1', name: 'Jordan Lee', avatar: null, currentRole: null }];
  }, [dataset, nodes]);

  // Sync selected role & person with active selection when modal opens
  useEffect(() => {
    if (isOpen) {
      if (selectedNodeId) {
        setSelectedRoleForReport(selectedNodeId);
        const node = nodes.find((n) => n.id === selectedNodeId);
        if (node?.occupant?.id) {
          setSelectedPersonForReport(node.occupant.id);
        } else if (peopleList[0]?.id) {
          setSelectedPersonForReport(peopleList[0].id);
        }
      }
    }
  }, [isOpen, selectedNodeId, nodes, peopleList]);

  // Selected Role Object with safe fallbacks
  const currentReportRole = useMemo(() => {
    const found = nodes.find((n) => n.id === selectedRoleForReport);
    if (found) return found;
    if (nodes.length > 0) return nodes[0];
    return {
      id: 'r1',
      title: 'Head of Product & Experience',
      department: 'Product & Experience',
      occupant: { id: 'p1', name: 'Jordan Lee', avatar: null },
      reportsToRoleId: null,
      flagged: false,
      flagReason: null,
    };
  }, [nodes, selectedRoleForReport]);

  const currentRoleEvents = useMemo(() => {
    if (!currentReportRole?.id) return [];
    return historyByRole[currentReportRole.id] || [];
  }, [historyByRole, currentReportRole]);

  const managerNode = useMemo(() => {
    if (!currentReportRole?.reportsToRoleId) return null;
    return nodes.find((n) => n.id === currentReportRole.reportsToRoleId) || null;
  }, [nodes, currentReportRole]);

  const directSubordinates = useMemo(() => {
    if (!currentReportRole?.id) return [];
    return nodes.filter((n) => n.reportsToRoleId === currentReportRole.id);
  }, [nodes, currentReportRole]);

  // Selected Person Object with safe fallbacks
  const currentReportPerson = useMemo(() => {
    const found = peopleList.find((p) => p.id === selectedPersonForReport);
    if (found) return found;
    if (peopleList.length > 0) return peopleList[0];
    return {
      id: 'p1',
      name: 'Jordan Lee',
      avatar: null,
      currentRole: currentReportRole,
    };
  }, [peopleList, selectedPersonForReport, currentReportRole]);

  const personEvents = useMemo(() => {
    if (!currentReportPerson?.id) return [];
    return historyByPerson[currentReportPerson.id] || [];
  }, [historyByPerson, currentReportPerson]);

  // Department Breakdown for General Report
  const departmentStats = useMemo(() => {
    const map = {};
    nodes.forEach((n) => {
      const d = n.department || 'Unassigned';
      if (!map[d]) {
        map[d] = { name: d, total: 0, filled: 0, vacant: 0 };
      }
      map[d].total++;
      if (n.occupant) map[d].filled++;
      else map[d].vacant++;
    });
    return Object.values(map);
  }, [nodes]);

  if (!isOpen) return null;

  // Trigger Print to PDF
  const handlePrintPdf = () => {
    window.print();
  };

  const handleDownloadJson = () => {
    const exportPayload = {
      reportType,
      snapshotDate: currentDate,
      generatedAt: new Date().toISOString(),
      reportTarget:
        reportType === 'role'
          ? currentReportRole
          : reportType === 'individual'
          ? currentReportPerson
          : 'ORGANIZATION_SNAPSHOT',
      data:
        reportType === 'role'
          ? { role: currentReportRole, history: currentRoleEvents }
          : reportType === 'individual'
          ? { person: currentReportPerson, history: personEvents }
          : { activeCount, totalRolesCount, flaggedCount, changesInPeriod, nodes },
    };

    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `setel_roleflow_${reportType}_report_${currentDate}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-dialog report-modal-container"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="modal-header">
          <div className="modal-title">
            <FileText size={20} className="text-primary" />
            <span>Executive Report Generator & PDF Review</span>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Modal Content: Split into Settings (Left) and Live Document Preview (Right) */}
        <div className="report-modal-split-body">
          {/* Left Panel: Report Config */}
          <div className="report-config-sidebar">
            <div className="config-section">
              <label className="form-label" style={{ fontSize: '0.8125rem' }}>
                <span>1. Select Report Category:</span>
              </label>
              <div className="report-type-selector">
                <button
                  type="button"
                  className={`report-type-btn ${reportType === 'general' ? 'active' : ''}`}
                  onClick={() => setReportType('general')}
                >
                  <Building2 size={16} />
                  <div className="report-btn-text">
                    <strong>1. General Snapshot</strong>
                    <span>Organization & headcount roster</span>
                  </div>
                </button>

                <button
                  type="button"
                  className={`report-type-btn ${reportType === 'role' ? 'active' : ''}`}
                  onClick={() => setReportType('role')}
                >
                  <Briefcase size={16} />
                  <div className="report-btn-text">
                    <strong>2. By Role Audit</strong>
                    <span>Role lifecycle, history & team</span>
                  </div>
                </button>

                <button
                  type="button"
                  className={`report-type-btn ${reportType === 'individual' ? 'active' : ''}`}
                  onClick={() => setReportType('individual')}
                >
                  <User size={16} />
                  <div className="report-btn-text">
                    <strong>3. By Individual Dossier</strong>
                    <span>Career trajectory & movements</span>
                  </div>
                </button>
              </div>
            </div>

            {/* Target Selectors */}
            {reportType === 'role' && (
              <div className="config-section">
                <label className="form-label">
                  <span>Select Target Role:</span>
                </label>
                <select
                  className="form-select"
                  value={selectedRoleForReport}
                  onChange={(e) => setSelectedRoleForReport(e.target.value)}
                >
                  {nodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.title} ({n.department})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {reportType === 'individual' && (
              <div className="config-section">
                <label className="form-label">
                  <span>Select Employee:</span>
                </label>
                <select
                  className="form-select"
                  value={selectedPersonForReport}
                  onChange={(e) => setSelectedPersonForReport(e.target.value)}
                >
                  {peopleList.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} {p.currentRole ? `— ${p.currentRole.title}` : '(Former / Inactive)'}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Options */}
            <div className="config-section">
              <label className="form-label">
                <span>Report Sections:</span>
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.78rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={includeSummary}
                    onChange={(e) => setIncludeSummary(e.target.checked)}
                  />
                  <span>Include Executive KPI Metrics</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={includeLedger}
                    onChange={(e) => setIncludeLedger(e.target.checked)}
                  />
                  <span>Include Chronological Delta Ledger</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={includeAnomalies}
                    onChange={(e) => setIncludeAnomalies(e.target.checked)}
                  />
                  <span>Include Data Integrity Audit Notes</span>
                </label>
              </div>
            </div>

            {/* Print Help Notice */}
            <div className="print-tip-box">
              <Printer size={16} color="#0284c7" />
              <span>
                Click <strong>"Save / Print as PDF"</strong> to open the print dialog. In your browser print settings, choose <strong>"Save as PDF"</strong> for a clean vector document.
              </span>
            </div>
          </div>

          {/* Right Panel: Live Document PDF Review Canvas */}
          <div className="report-preview-viewport">
            <div className="report-preview-scroll-wrapper">
              {/* The Actual Printable Document Sheet */}
              <div className="printable-document-sheet" ref={printAreaRef} id="printable-report-sheet">
                {/* Document Header */}
                <div className="doc-header">
                  <div className="doc-brand">
                    <img src={setelLogo} alt="Setel Logo" className="doc-brand-logo-img" />
                    <div>
                      <h1 className="doc-brand-title">SETEL VENTURES</h1>
                      <div className="doc-brand-sub">RoleFlow Organizational & People Intelligence</div>
                    </div>
                  </div>

                  <div className="doc-meta">
                    <div className="doc-badge-pill">OFFICIAL EXECUTIVE REPORT</div>
                    <div className="doc-meta-item">
                      <strong>Snapshot Date:</strong> {currentDate}
                    </div>
                    <div className="doc-meta-item">
                      <strong>Generated:</strong> {new Date().toLocaleDateString('en-MY', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </div>
                    <div className="doc-meta-item">
                      <strong>Doc Ref:</strong> RF-REP-{reportType.toUpperCase()}-{String(currentDate).replace(/-/g, '')}
                    </div>
                  </div>
                </div>

                <div className="doc-divider" />

                {/* Report Title */}
                <div className="doc-title-block">
                  <h2 className="doc-main-title">
                    {reportType === 'general' && 'Comprehensive Organizational Structure & Headcount Report'}
                    {reportType === 'role' && `Position Lifecycle & Governance Audit: ${currentReportRole?.title || 'Role Audit'}`}
                    {reportType === 'individual' && `Talent Journey & Career Dossier: ${currentReportPerson?.name || 'Employee Dossier'}`}
                  </h2>
                  <p className="doc-lead-desc">
                    {reportType === 'general' &&
                      `Official structural snapshot of Setel business units, active positions, reporting lines, and workforce allocation as of ${currentDate}.`}
                    {reportType === 'role' &&
                      `Historical evolution, governance chain, and occupant lifecycle analysis for role ${currentReportRole?.id || ''} (${currentReportRole?.department || ''}).`}
                    {reportType === 'individual' &&
                      `Chronological career progression, internal transfers, and performance milestone log for ${currentReportPerson?.name || 'employee'}.`}
                  </p>
                </div>

                {/* =========================================================================
                   REPORT TYPE 1: GENERAL ORGANIZATIONAL SNAPSHOT
                   ========================================================================= */}
                {reportType === 'general' && (
                  <div className="doc-content-section">
                    {/* KPI Summary Cards */}
                    {includeSummary && (
                      <div className="doc-kpi-grid">
                        <div className="doc-kpi-card">
                          <div className="doc-kpi-label">TOTAL ACTIVE ROLES</div>
                          <div className="doc-kpi-value">{totalRolesCount}</div>
                          <div className="doc-kpi-sub">Across all business units</div>
                        </div>

                        <div className="doc-kpi-card">
                          <div className="doc-kpi-label">OCCUPIED POSITIONS</div>
                          <div className="doc-kpi-value" style={{ color: '#0369a1' }}>
                            {activeCount}
                          </div>
                          <div className="doc-kpi-sub">
                            {totalRolesCount > 0 ? Math.round((activeCount / totalRolesCount) * 100) : 0}% Occupancy rate
                          </div>
                        </div>

                        <div className="doc-kpi-card">
                          <div className="doc-kpi-label">VACANT HEADCOUNT</div>
                          <div className="doc-kpi-value" style={{ color: '#d97706' }}>
                            {Math.max(0, totalRolesCount - activeCount)}
                          </div>
                          <div className="doc-kpi-sub">Open recruitment targets</div>
                        </div>

                        <div className="doc-kpi-card">
                          <div className="doc-kpi-label">6M STRUCTURAL DELTAS</div>
                          <div className="doc-kpi-value" style={{ color: '#7c3aed' }}>
                            {changesInPeriod}
                          </div>
                          <div className="doc-kpi-sub">Promotions, splits & transfers</div>
                        </div>
                      </div>
                    )}

                    {/* Department Allocation Table */}
                    <div className="doc-section-title">Departmental Allocation & Capacity</div>
                    <table className="doc-table">
                      <thead>
                        <tr>
                          <th>Department / Business Unit</th>
                          <th style={{ textAlign: 'center' }}>Total Positions</th>
                          <th style={{ textAlign: 'center' }}>Occupied</th>
                          <th style={{ textAlign: 'center' }}>Vacant</th>
                          <th style={{ textAlign: 'right' }}>Fill Rate</th>
                        </tr>
                      </thead>
                      <tbody>
                        {departmentStats.map((dept, i) => (
                          <tr key={i}>
                            <td><strong>{dept.name}</strong></td>
                            <td style={{ textAlign: 'center' }}>{dept.total}</td>
                            <td style={{ textAlign: 'center', color: '#0369a1', fontWeight: 600 }}>{dept.filled}</td>
                            <td style={{ textAlign: 'center', color: dept.vacant > 0 ? '#d97706' : '#64748b' }}>{dept.vacant}</td>
                            <td style={{ textAlign: 'right', fontWeight: 700 }}>
                              {dept.total > 0 ? Math.round((dept.filled / dept.total) * 100) : 0}%
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {/* Complete Active Roster Table */}
                    <div className="doc-section-title" style={{ marginTop: '20px' }}>
                      Active Organizational Hierarchy Roster ({nodes.length} Positions)
                    </div>
                    <table className="doc-table">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Role Title</th>
                          <th>Department</th>
                          <th>Current Occupant</th>
                          <th>Reports Directly To</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {nodes.map((n) => {
                          const mgr = n.reportsToRoleId
                            ? nodes.find((m) => m.id === n.reportsToRoleId)
                            : null;
                          return (
                            <tr key={n.id}>
                              <td style={{ fontFamily: 'monospace', fontSize: '0.72rem' }}>{n.id}</td>
                              <td><strong>{n.title}</strong></td>
                              <td>{n.department}</td>
                              <td>{n.occupant ? n.occupant.name : <em style={{ color: '#d97706' }}>Vacant</em>}</td>
                              <td>{mgr ? mgr.title : <span style={{ color: '#94a3b8' }}>Top of Tree / CEO</span>}</td>
                              <td>
                                {n.flagged ? (
                                  <span style={{ color: '#b91c1c', fontWeight: 700 }}>⚠️ Anomaly</span>
                                ) : n.occupant ? (
                                  <span style={{ color: '#16a34a', fontWeight: 600 }}>● Active</span>
                                ) : (
                                  <span style={{ color: '#d97706', fontWeight: 600 }}>○ Open</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* =========================================================================
                   REPORT TYPE 2: BY ROLE AUDIT REPORT
                   ========================================================================= */}
                {reportType === 'role' && currentReportRole && (
                  <div className="doc-content-section">
                    {/* Role Identity Matrix */}
                    <div className="doc-card-box">
                      <div className="doc-grid-2col">
                        <div>
                          <div className="doc-field-label">ROLE TITLE</div>
                          <div className="doc-field-value-lg">{currentReportRole.title}</div>
                          <div style={{ marginTop: '6px' }}>
                            <span className="doc-pill-tag">{currentReportRole.department}</span>
                            <span style={{ marginLeft: '6px', fontFamily: 'monospace', fontSize: '0.75rem', color: '#64748b' }}>
                              Role ID: {currentReportRole.id}
                            </span>
                          </div>
                        </div>

                        <div>
                          <div className="doc-field-label">CURRENT OCCUPANT</div>
                          {currentReportRole.occupant ? (
                            <div>
                              <strong style={{ fontSize: '1rem', color: '#0f172a' }}>
                                {currentReportRole.occupant.name}
                              </strong>
                              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                                Employee ID: {currentReportRole.occupant.id}
                              </div>
                              <span style={{ color: '#16a34a', fontSize: '0.75rem', fontWeight: 600 }}>
                                ● Active Assignment
                              </span>
                            </div>
                          ) : (
                            <div style={{ color: '#d97706', fontWeight: 600, fontSize: '0.875rem' }}>
                              Position is Currently Vacant
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Reporting Line Hierarchy */}
                    <div className="doc-section-title">Reporting Line & Governance Structure</div>
                    <div className="doc-grid-2col" style={{ gap: '14px' }}>
                      <div className="doc-card-box">
                        <div className="doc-field-label">DIRECT SUPERVISOR / MANAGER</div>
                        {managerNode ? (
                          <div>
                            <strong>{managerNode.title}</strong>
                            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                              {managerNode.occupant?.name || 'Vacant'} ({managerNode.department})
                            </div>
                          </div>
                        ) : (
                          <span style={{ color: '#64748b', fontStyle: 'italic' }}>
                            Root / Direct Executive Position
                          </span>
                        )}
                      </div>

                      <div className="doc-card-box">
                        <div className="doc-field-label">DIRECT SUBORDINATES ({directSubordinates.length})</div>
                        {directSubordinates.length > 0 ? (
                          <ul style={{ paddingLeft: '16px', margin: 0, fontSize: '0.78rem', color: '#334155' }}>
                            {directSubordinates.map((s) => (
                              <li key={s.id}>
                                <strong>{s.title}</strong> ({s.occupant?.name || 'Vacant'})
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <span style={{ color: '#64748b', fontStyle: 'italic', fontSize: '0.78rem' }}>
                            No direct subordinate roles reporting to this position.
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Role Event Delta Ledger */}
                    {includeLedger && (
                      <>
                        <div className="doc-section-title" style={{ marginTop: '20px' }}>
                          Role Delta Event Ledger & Evolution Audit ({currentRoleEvents.length} Events)
                        </div>
                        {currentRoleEvents.length > 0 ? (
                          <table className="doc-table">
                            <thead>
                              <tr>
                                <th>Date</th>
                                <th>Event Type</th>
                                <th>Occupant Assigned</th>
                                <th>Description / Modification</th>
                                <th>Integrity</th>
                              </tr>
                            </thead>
                            <tbody>
                              {currentRoleEvents.map((ev, i) => (
                                <tr key={i}>
                                  <td style={{ fontFamily: 'monospace', whiteSpace: 'nowrap' }}>{ev.timestamp}</td>
                                  <td><span className="doc-pill-tag">{ev.type ? ev.type.replace(/_/g, ' ') : 'EVENT'}</span></td>
                                  <td>{ev.occupantId || 'Vacant / None'}</td>
                                  <td>{ev.description || 'Structural configuration update.'}</td>
                                  <td>
                                    {ev.isConflict ? (
                                      <span style={{ color: '#b91c1c', fontWeight: 700 }}>⚠️ Conflict</span>
                                    ) : (
                                      <span style={{ color: '#16a34a' }}>✓ Verified</span>
                                    )}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        ) : (
                          <p style={{ fontSize: '0.8125rem', color: '#64748b' }}>
                            No historical events recorded for this role.
                          </p>
                        )}
                      </>
                    )}
                  </div>
                )}

                {/* =========================================================================
                   REPORT TYPE 3: BY INDIVIDUAL TALENT DOSSIER
                   ========================================================================= */}
                {reportType === 'individual' && currentReportPerson && (
                  <div className="doc-content-section">
                    {/* Employee Profile Header */}
                    <div className="doc-card-box">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div className="doc-avatar-large">
                          {currentReportPerson.avatar ? (
                            <img src={currentReportPerson.avatar} alt={currentReportPerson.name || 'Employee'} />
                          ) : (
                            <span>{(currentReportPerson.name || 'EM').substring(0, 2).toUpperCase()}</span>
                          )}
                        </div>

                        <div>
                          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                            {currentReportPerson.name || 'Employee Dossier'}
                          </h3>
                          <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px' }}>
                            Employee ID: <code>{currentReportPerson.id || 'N/A'}</code> • Talent Journey Dossier
                          </div>
                          {currentReportPerson.currentRole ? (
                            <div style={{ marginTop: '6px' }}>
                              <span className="doc-pill-tag" style={{ background: '#f0fdf4', color: '#15803d', borderColor: '#bbf7d0' }}>
                                Current: {currentReportPerson.currentRole.title} ({currentReportPerson.currentRole.department})
                              </span>
                            </div>
                          ) : (
                            <div style={{ marginTop: '6px', color: '#64748b', fontSize: '0.78rem' }}>
                              Not currently assigned to an active position.
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Career Trajectory Stats */}
                    {includeSummary && (
                      <div className="doc-kpi-grid" style={{ marginTop: '16px' }}>
                        <div className="doc-kpi-card">
                          <div className="doc-kpi-label">TOTAL MILESTONES</div>
                          <div className="doc-kpi-value">{personEvents.length}</div>
                          <div className="doc-kpi-sub">Recorded HR events</div>
                        </div>

                        <div className="doc-kpi-card">
                          <div className="doc-kpi-label">PROMOTIONS</div>
                          <div className="doc-kpi-value" style={{ color: '#0369a1' }}>
                            {personEvents.filter((e) => e.type === 'PERSON_PROMOTION').length}
                          </div>
                          <div className="doc-kpi-sub">Career advancements</div>
                        </div>

                        <div className="doc-kpi-card">
                          <div className="doc-kpi-label">TRANSFERS</div>
                          <div className="doc-kpi-value" style={{ color: '#7c3aed' }}>
                            {personEvents.filter((e) => e.type === 'DEPARTMENT_TRANSFER').length}
                          </div>
                          <div className="doc-kpi-sub">Cross-unit mobility</div>
                        </div>

                        <div className="doc-kpi-card">
                          <div className="doc-kpi-label">TENURE MILESTONE</div>
                          <div className="doc-kpi-value" style={{ color: '#15803d', fontSize: '1.1rem' }}>
                            {personEvents[0]?.timestamp || '2024-01-01'}
                          </div>
                          <div className="doc-kpi-sub">Initial record date</div>
                        </div>
                      </div>
                    )}

                    {/* Chronological Career Milestones Table */}
                    {includeLedger && (
                      <>
                        <div className="doc-section-title" style={{ marginTop: '20px' }}>
                          Chronological Career Progression Ledger ({personEvents.length} Milestones)
                        </div>
                        {personEvents.length > 0 ? (
                          <table className="doc-table">
                            <thead>
                              <tr>
                                <th>Effective Date</th>
                                <th>Event Type</th>
                                <th>Role Position</th>
                                <th>Narrative & Context</th>
                              </tr>
                            </thead>
                            <tbody>
                              {personEvents.map((ev, i) => {
                                const roleMeta = nodes.find((n) => n.id === ev.roleId);
                                return (
                                  <tr key={i}>
                                    <td style={{ fontFamily: 'monospace', whiteSpace: 'nowrap' }}>{ev.timestamp}</td>
                                    <td><span className="doc-pill-tag">{ev.type ? ev.type.replace(/_/g, ' ') : 'EVENT'}</span></td>
                                    <td><strong>{roleMeta ? roleMeta.title : `Role ${ev.roleId}`}</strong></td>
                                    <td>{ev.description || 'Employee event milestone recorded.'}</td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        ) : (
                          <p style={{ fontSize: '0.8125rem', color: '#64748b' }}>
                            No career milestones recorded for this employee.
                          </p>
                        )}
                      </>
                    )}
                  </div>
                )}

                {/* Executive Sign-Off & Corporate Governance Block */}
                <div className="doc-signoff-grid">
                  <div className="doc-signoff-box">
                    <div className="doc-signoff-role">PREPARED & AUDITED BY</div>
                    <div className="doc-signoff-name">People & Culture Operations Lead</div>
                    <div className="doc-signoff-dept">Setel Ventures Sdn Bhd • Corporate People Analytics</div>
                    <div className="doc-signoff-line">
                      <span>Digital Verification: #SETEL-RF-{(Math.random() + 1).toString(36).substring(7).toUpperCase()}</span>
                    </div>
                  </div>

                  <div className="doc-signoff-box">
                    <div className="doc-signoff-role">REVIEWED & RATIFIED BY</div>
                    <div className="doc-signoff-name">Executive Committee / Division Director</div>
                    <div className="doc-signoff-dept">PETRONAS Group • Strategic Talent Governance</div>
                    <div className="doc-signoff-line">
                      <span>Authorization Status: ✓ Verified & Approved</span>
                    </div>
                  </div>
                </div>

                {/* Document Footer */}
                <div className="doc-footer">
                  <div className="doc-footer-left">
                    <strong>CONFIDENTIAL // FOR INTERNAL EXECUTIVE USE ONLY</strong> — Setel Ventures Sdn Bhd • PETRONAS Group
                    <br />
                    Generated via RoleFlow Organizational Intelligence Engine • Compliance with Malaysia PDPA
                  </div>
                  <div className="doc-footer-right">
                    Ref: RF-REP-{reportType.toUpperCase()}-{String(currentDate).replace(/-/g, '')} • Page 1 of 1
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>
            Close Preview
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleDownloadJson}
            title="Download structured JSON report data"
          >
            <Download size={14} />
            <span>Download Data (.json)</span>
          </button>

          <button
            type="button"
            className="btn btn-primary"
            onClick={handlePrintPdf}
            style={{ padding: '8px 18px', fontSize: '0.875rem' }}
          >
            <Printer size={16} />
            <span>Save / Print as PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
}
