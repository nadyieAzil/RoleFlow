import React, { useState, useMemo } from 'react';
import {
  User,
  Search,
  Building,
  Calendar,
  TrendingUp,
  Award,
  CheckCircle2,
  Briefcase,
  Star,
  Target,
  FileText,
  Mail,
  MapPin,
  Clock,
  ShieldCheck,
  ArrowRight,
  Layers,
  Sparkles,
  Users,
} from 'lucide-react';

export default function EmployeeDossierView({
  nodes = [],
  dataset = {},
  historyByPerson = {},
  historyByRole = {},
  currentDate = '2026-05-18',
  departmentsList = [],
  userRole = 'hr_admin', // 'hr_admin' | 'employee'
}) {
  const [selectedPersonId, setSelectedPersonId] = useState('p8'); // Anh Nguyen or first employee
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState('ALL');
  const [activeProfileTab, setActiveProfileTab] = useState('timeline'); // 'timeline' | 'performance' | 'team' | 'documents'

  const isHrAdmin = userRole === 'hr_admin';

  // Build employee list
  const peopleList = useMemo(() => {
    const rawPeople = dataset?.people || [];
    return rawPeople.map((p) => {
      const activeRole = nodes.find((n) => n.occupant?.id === p.id) || null;
      const events = historyByPerson[p.id] || [];
      return {
        id: p.id,
        name: p.name,
        initials: p.initials || p.name.substring(0, 2).toUpperCase(),
        avatar: p.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(p.name)}`,
        currentRole: activeRole,
        department: activeRole?.department || 'Unassigned',
        eventsCount: events.length,
        promotionsCount: events.filter((e) => e.type === 'PERSON_PROMOTION').length,
        transfersCount: events.filter((e) => e.type === 'DEPARTMENT_TRANSFER').length,
      };
    });
  }, [dataset.people, nodes, historyByPerson]);

  // Filtered employee directory
  const filteredPeople = useMemo(() => {
    return peopleList.filter((p) => {
      const matchSearch =
        !searchQuery ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.currentRole?.title?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchDept =
        selectedDeptFilter === 'ALL' ||
        p.department.toLowerCase() === selectedDeptFilter.toLowerCase();

      return matchSearch && matchDept;
    });
  }, [peopleList, searchQuery, selectedDeptFilter]);

  // Currently Selected Employee Object
  const selectedPerson = useMemo(() => {
    return (
      peopleList.find((p) => p.id === selectedPersonId) ||
      peopleList[0] || {
        id: 'p1',
        name: 'Brett McQuail',
        initials: 'BM',
        avatar: null,
        currentRole: nodes[0],
        department: 'Executive & Leadership',
      }
    );
  }, [peopleList, selectedPersonId, nodes]);

  const personHistory = useMemo(() => {
    return historyByPerson[selectedPerson.id] || [];
  }, [historyByPerson, selectedPerson.id]);

  // Manager Node
  const managerNode = useMemo(() => {
    if (!selectedPerson.currentRole?.reportsToRoleId) return null;
    return nodes.find((n) => n.id === selectedPerson.currentRole.reportsToRoleId) || null;
  }, [nodes, selectedPerson.currentRole]);

  // Team Peers / Subordinates
  const directSubordinates = useMemo(() => {
    if (!selectedPerson.currentRole?.id) return [];
    return nodes.filter((n) => n.reportsToRoleId === selectedPerson.currentRole.id);
  }, [nodes, selectedPerson.currentRole]);

  // Department color theme
  const getDeptColor = (dept) => {
    const d = (dept || '').toLowerCase();
    if (d.includes('product') || d.includes('design')) return '#ea580c';
    if (d.includes('engineer') || d.includes('tech')) return '#dc2626';
    if (d.includes('payment') || d.includes('platform')) return '#475569';
    if (d.includes('merchant') || d.includes('operation')) return '#0891b2';
    return '#0284c7';
  };

  return (
    <div className="employee-view-container">
      {/* 1. Left Sidebar: Employee Directory */}
      <aside className="employee-directory-sidebar">
        <div className="employee-dir-header">
          <div className="employee-dir-title">
            <User size={16} color="#0284c7" />
            <span>Talent Directory ({filteredPeople.length})</span>
          </div>

          {/* Search Box */}
          <div className="employee-search-box">
            <Search size={13} color="#94a3b8" />
            <input
              type="text"
              placeholder="Search talent or role..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Department Filter Pills */}
          <div className="employee-dept-filter-row">
            <button
              className={`emp-dept-pill ${selectedDeptFilter === 'ALL' ? 'active' : ''}`}
              onClick={() => setSelectedDeptFilter('ALL')}
            >
              All
            </button>
            {departmentsList.map((d) => (
              <button
                key={d}
                className={`emp-dept-pill ${selectedDeptFilter === d ? 'active' : ''}`}
                onClick={() => setSelectedDeptFilter(d)}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Employee Cards List */}
        <div className="employee-card-list">
          {filteredPeople.map((person) => {
            const isSelected = person.id === selectedPerson.id;
            const deptColor = getDeptColor(person.department);

            return (
              <div
                key={person.id}
                className={`employee-dir-card ${isSelected ? 'selected' : ''}`}
                onClick={() => setSelectedPersonId(person.id)}
              >
                <div className="emp-card-avatar">
                  {person.avatar ? (
                    <img src={person.avatar} alt={person.name} />
                  ) : (
                    <span>{person.initials}</span>
                  )}
                </div>

                <div className="emp-card-body">
                  <div className="emp-card-name-row">
                    <strong className="emp-card-name">{person.name}</strong>
                    <span className="emp-card-id">{person.id}</span>
                  </div>

                  <div className="emp-card-title">
                    {person.currentRole ? person.currentRole.title : 'Unassigned / Inactive'}
                  </div>

                  <div className="emp-card-meta">
                    <span
                      className="emp-dept-badge"
                      style={{ color: deptColor, borderColor: `${deptColor}40` }}
                    >
                      {person.department}
                    </span>
                    <span className="emp-milestones-tag">
                      {person.eventsCount} {person.eventsCount === 1 ? 'event' : 'events'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </aside>

      {/* 2. Main Right Area: Talent Dossier & Performance Hub */}
      <main className="employee-dossier-main">
        {/* PDPA Compliance Warning if in Employee View */}
        {!isHrAdmin && (
          <div className="pdpa-banner">
            <ShieldCheck size={16} color="#059669" />
            <span>
              <strong>PDPA Data Governance Active:</strong> Viewing in <em>Employee Self-Service Mode</em>. Confidential executive appraisal ratings and flight-risk analytics are masked in compliance with Malaysia's Personal Data Protection Act.
            </span>
          </div>
        )}

        {/* Profile Hero Header */}
        <section className="profile-hero-card">
          <div className="profile-hero-top">
            <div className="profile-avatar-wrapper">
              <img
                src={selectedPerson.avatar}
                alt={selectedPerson.name}
                className="profile-large-avatar"
              />
              <span className="profile-status-badge">● Active Full-Time</span>
            </div>

            <div className="profile-hero-info">
              <div className="profile-badge-row">
                <span
                  className="profile-dept-pill"
                  style={{ color: getDeptColor(selectedPerson.department) }}
                >
                  {selectedPerson.department}
                </span>
                <span className="profile-id-pill">ID: {selectedPerson.id}</span>
                <span className="profile-status-pill">
                  {isHrAdmin ? 'HR Executive Verified' : 'Employee Self-Service'}
                </span>
              </div>

              <h1 className="profile-hero-name">{selectedPerson.name}</h1>
              <div className="profile-hero-title">
                {selectedPerson.currentRole
                  ? selectedPerson.currentRole.title
                  : 'Senior Specialist'}
              </div>

              {/* Meta contact row */}
              <div className="profile-contact-row">
                <div className="contact-item">
                  <Building size={13} color="#0284c7" />
                  <span>Setel Ventures Sdn Bhd • PETRONAS Group</span>
                </div>
                <div className="contact-item">
                  <MapPin size={13} color="#0284c7" />
                  <span>The Vertical, Bangsar South, KL</span>
                </div>
                <div className="contact-item">
                  <Mail size={13} color="#0284c7" />
                  <span>{selectedPerson.name.toLowerCase().replace(/\s+/g, '.')}@setel.my</span>
                </div>
              </div>
            </div>

            {/* Direct Manager Quick Card */}
            {managerNode && (
              <div className="profile-manager-card">
                <div className="manager-card-label">REPORTS DIRECTLY TO</div>
                <div className="manager-card-body">
                  <div className="manager-avatar">
                    <span>{managerNode.occupant?.initials || 'M'}</span>
                  </div>
                  <div>
                    <strong className="manager-name">
                      {managerNode.occupant?.name || 'Vacant Manager'}
                    </strong>
                    <div className="manager-title">{managerNode.title}</div>
                    <span className="manager-dept">{managerNode.department}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Quick Metrics Bar */}
          <div className="profile-metrics-bar">
            <div className="metric-box">
              <div className="metric-label">TENURE MILESTONES</div>
              <div className="metric-val" style={{ color: '#0369a1' }}>
                {personHistory.length} Recorded
              </div>
              <div className="metric-sub">Full career trajectory</div>
            </div>

            <div className="metric-box">
              <div className="metric-label">PROMOTIONS EARNED</div>
              <div className="metric-val" style={{ color: '#16a34a' }}>
                {personHistory.filter((e) => e.type === 'PERSON_PROMOTION').length}
              </div>
              <div className="metric-sub">Merit advancements</div>
            </div>

            <div className="metric-box">
              <div className="metric-label">MOBILITY TRANSFERS</div>
              <div className="metric-val" style={{ color: '#7c3aed' }}>
                {personHistory.filter((e) => e.type === 'DEPARTMENT_TRANSFER').length}
              </div>
              <div className="metric-sub">Cross-squad agility</div>
            </div>

            <div className="metric-box">
              <div className="metric-label">PERFORMANCE RATING</div>
              <div className="metric-val" style={{ color: '#ea580c', fontSize: isHrAdmin ? '1.15rem' : '0.8125rem' }}>
                {isHrAdmin ? '4.9 / 5.0' : '🔒 PDPA Masked'}
              </div>
              <div className="metric-sub">
                {isHrAdmin ? '★ Top Tier Performer' : 'Restricted to HR Leadership'}
              </div>
            </div>

            <div className="metric-box">
              <div className="metric-label">RETENTION & FLIGHT RISK</div>
              <div className="metric-val" style={{ color: '#059669', fontSize: isHrAdmin ? '1.15rem' : '0.8125rem' }}>
                {isHrAdmin ? 'Low (98%)' : '🔒 Confidential'}
              </div>
              <div className="metric-sub">
                {isHrAdmin ? 'High engagement index' : 'Restricted to HR Leadership'}
              </div>
            </div>
          </div>
        </section>

        {/* Profile Inner Navigation Tabs */}
        <div className="profile-inner-tabs">
          <button
            className={`profile-tab-btn ${activeProfileTab === 'timeline' ? 'active' : ''}`}
            onClick={() => setActiveProfileTab('timeline')}
          >
            <Clock size={14} />
            <span>1. Career Journey & Delta Ledger ({personHistory.length})</span>
          </button>

          <button
            className={`profile-tab-btn ${activeProfileTab === 'performance' ? 'active' : ''}`}
            onClick={() => setActiveProfileTab('performance')}
          >
            <Target size={14} />
            <span>2. Performance, OKRs & Competency Ratings</span>
          </button>

          <button
            className={`profile-tab-btn ${activeProfileTab === 'team' ? 'active' : ''}`}
            onClick={() => setActiveProfileTab('team')}
          >
            <Users size={14} />
            <span>3. Governance & Reporting Team ({directSubordinates.length})</span>
          </button>

          <button
            className={`profile-tab-btn ${activeProfileTab === 'documents' ? 'active' : ''}`}
            onClick={() => setActiveProfileTab('documents')}
          >
            <FileText size={14} />
            <span>4. HR Compliance & Records</span>
          </button>
        </div>

        {/* Tab 1: Career Progression & Historical Timeline */}
        {activeProfileTab === 'timeline' && (
          <div className="profile-tab-content">
            <div className="section-card">
              <div className="section-card-header">
                <div>
                  <h3 className="section-card-title">Chronological Career Evolution & Event Ledger</h3>
                  <p className="section-card-sub">
                    Official Setel HR ledger of every promotion, transfer, title redesignation, and role assignment.
                  </p>
                </div>
                <span className="badge-verified">
                  <ShieldCheck size={14} />
                  <span>Ledger Synchronized</span>
                </span>
              </div>

              <div className="career-timeline-wrapper">
                {personHistory.map((event, idx) => {
                  const roleMeta = nodes.find((n) => n.id === event.roleId);
                  const isPromotion = event.type === 'PERSON_PROMOTION';
                  const isTransfer = event.type === 'DEPARTMENT_TRANSFER';

                  return (
                    <div key={idx} className="timeline-step-item">
                      <div className="timeline-dot-wrapper">
                        <div
                          className="timeline-dot"
                          style={{
                            backgroundColor: isPromotion
                              ? '#16a34a'
                              : isTransfer
                              ? '#7c3aed'
                              : '#0284c7',
                          }}
                        />
                        {idx < personHistory.length - 1 && <div className="timeline-line" />}
                      </div>

                      <div className="timeline-card">
                        <div className="timeline-card-header">
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span className="timeline-date-tag">{event.timestamp}</span>
                            <span
                              className="timeline-type-pill"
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
                              }}
                            >
                              {event.type.replace(/_/g, ' ')}
                            </span>
                          </div>
                          <span className="timeline-event-id">Ref: {event.eventId}</span>
                        </div>

                        <div className="timeline-role-title">
                          {roleMeta ? roleMeta.title : `Role ${event.roleId}`}
                        </div>

                        <div className="timeline-narrative">{event.description}</div>

                        <div className="timeline-footer-meta">
                          <span>
                            <strong>Department:</strong> {roleMeta?.department || 'Setel'}
                          </span>
                          <span>
                            <strong>Reporting Line:</strong>{' '}
                            {event.reportsToRoleId ? `Role ${event.reportsToRoleId}` : 'Executive Root'}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Performance, OKRs & Competency Ratings */}
        {activeProfileTab === 'performance' && (
          <div className="profile-tab-content" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Quarterly Performance Reviews */}
            <div className="section-card">
              <div className="section-card-header">
                <div>
                  <h3 className="section-card-title">Quarterly Appraisal & OKR Achievement History</h3>
                  <p className="section-card-sub">
                    Bi-annual and quarterly goal accomplishment verified by People & Culture operations.
                  </p>
                </div>
              </div>

              <div className="okr-grid">
                <div className="okr-card">
                  <div className="okr-quarter-label">Q1 2025 REVIEW</div>
                  <div className="okr-score" style={{ color: '#16a34a' }}>
                    96% Achieved
                  </div>
                  <div className="okr-title">★ Exceeds Strategic Targets</div>
                  <p className="okr-desc">
                    Spearheaded cross-functional delivery on schedule with zero high-severity incidents.
                  </p>
                </div>

                <div className="okr-card">
                  <div className="okr-quarter-label">Q4 2024 REVIEW</div>
                  <div className="okr-score" style={{ color: '#0369a1' }}>
                    94% Achieved
                  </div>
                  <div className="okr-title">★ Superior Performance</div>
                  <p className="okr-desc">
                    Streamlined squad workflow and increased customer satisfaction response rates by 22%.
                  </p>
                </div>

                <div className="okr-card">
                  <div className="okr-quarter-label">Q2 2024 REVIEW</div>
                  <div className="okr-score" style={{ color: '#7c3aed' }}>
                    92% Achieved
                  </div>
                  <div className="okr-title">✓ Consistently Exceeds Goals</div>
                  <p className="okr-desc">
                    Successfully integrated PETRONAS Mesra rewards conversions and cloud architecture benchmarks.
                  </p>
                </div>
              </div>
            </div>

            {/* Core Competency Radar / Skill Bars */}
            <div className="section-card">
              <h3 className="section-card-title">Core Competencies & Leadership Skill Ratings</h3>
              <div className="skills-grid" style={{ marginTop: '14px' }}>
                <div className="skill-item">
                  <div className="skill-label-row">
                    <span>Technical Architecture & Domain Mastery</span>
                    <strong>96%</strong>
                  </div>
                  <div className="skill-progress-track">
                    <div className="skill-progress-bar" style={{ width: '96%', backgroundColor: '#0284c7' }} />
                  </div>
                </div>

                <div className="skill-item">
                  <div className="skill-label-row">
                    <span>Fintech Security & Governance Compliance</span>
                    <strong>92%</strong>
                  </div>
                  <div className="skill-progress-track">
                    <div className="skill-progress-bar" style={{ width: '92%', backgroundColor: '#16a34a' }} />
                  </div>
                </div>

                <div className="skill-item">
                  <div className="skill-label-row">
                    <span>Cross-Functional Squad Leadership</span>
                    <strong>94%</strong>
                  </div>
                  <div className="skill-progress-track">
                    <div className="skill-progress-bar" style={{ width: '94%', backgroundColor: '#7c3aed' }} />
                  </div>
                </div>

                <div className="skill-item">
                  <div className="skill-label-row">
                    <span>Customer Empathy & Product Delivery Speed</span>
                    <strong>90%</strong>
                  </div>
                  <div className="skill-progress-track">
                    <div className="skill-progress-bar" style={{ width: '90%', backgroundColor: '#ea580c' }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Governance & Reporting Team */}
        {activeProfileTab === 'team' && (
          <div className="profile-tab-content">
            <div className="section-card">
              <h3 className="section-card-title">Governance & Direct Subordinates ({directSubordinates.length})</h3>
              <p className="section-card-sub">
                Active organizational reporting hierarchy connected to this employee position.
              </p>

              {directSubordinates.length > 0 ? (
                <div className="subordinates-grid" style={{ marginTop: '14px' }}>
                  {directSubordinates.map((sub) => (
                    <div key={sub.id} className="subordinate-card">
                      <div className="sub-avatar">
                        <span>{sub.occupant?.initials || 'S'}</span>
                      </div>
                      <div className="sub-info">
                        <strong>{sub.occupant ? sub.occupant.name : 'Vacant Position'}</strong>
                        <div className="sub-title">{sub.title}</div>
                        <span className="sub-dept">{sub.department} • Role {sub.id}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ padding: '24px', textAlign: 'center', color: '#64748b', fontSize: '0.8125rem' }}>
                  This position does not currently have direct subordinate roles assigned.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 4: HR Compliance & Records */}
        {activeProfileTab === 'documents' && (
          <div className="profile-tab-content">
            <div className="section-card">
              <h3 className="section-card-title">Official Employment Records & Audit Documents</h3>
              <p className="section-card-sub">
                Verified HR records generated through RoleFlow Organizational Intelligence.
              </p>

              <div className="doc-records-list" style={{ marginTop: '14px' }}>
                <div className="doc-record-row">
                  <FileText size={18} color="#0284c7" />
                  <div style={{ flex: 1 }}>
                    <strong>Official Letter of Appointment & Role Instantiation</strong>
                    <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                      Ref: SETEL/HR/{selectedPerson.id.toUpperCase()}/2024 • Verified by PETRONAS People & Culture
                    </div>
                  </div>
                  <span className="badge-verified">Verified Active</span>
                </div>

                <div className="doc-record-row">
                  <Award size={18} color="#16a34a" />
                  <div style={{ flex: 1 }}>
                    <strong>Merit Career Promotion Confirmation Memorandum</strong>
                    <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                      Signed by Division Director • Effective in organizational timeline ledger
                    </div>
                  </div>
                  <span className="badge-verified">Audited</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
