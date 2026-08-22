import React from 'react';
import {
  Search,
  PlusCircle,
  RefreshCw,
  Download,
  Users,
  ShieldCheck,
  X,
  GitBranch,
  User,
  Lock,
  RotateCcw,
  GitCompare,
} from 'lucide-react';
import setelLogo from '../assets/setel-logo.png';

export default function Navbar({
  currentView = 'org',
  onSelectView,
  onNavigateLanding,
  userRole = 'hr_admin',
  onToggleUserRole,
  onResetData,
  onOpenDiffModal,
  searchQuery,
  onSearchChange,
  onOpenAiModal,
  onOpenCsvModal,
  activeCount = 19,
  totalRolesCount = 28,
  onExportData,
}) {
  return (
    <header className="navbar">
      {/* Left: Brand Identity + View Switcher */}
      <div className="brand-section">
        <div
          onClick={onNavigateLanding}
          style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
          title="Return to Welcome & Overview Landing Page"
        >
          <img
            src={setelLogo}
            alt="Setel Logo"
            className="brand-logo-img"
          />
          <div className="brand-text">
            <div className="brand-title-row">
              <span className="brand-title-roleflow">RoleFlow</span>
            </div>
            <span className="brand-subtitle">Setel Careers & Org Journey Engine</span>
          </div>
        </div>

        {/* View Switcher: Org Tree vs Talent Hub */}
        <div className="nav-view-switcher">
          <button
            type="button"
            className={`nav-view-btn ${currentView === 'org' ? 'active' : ''}`}
            onClick={() => onSelectView && onSelectView('org')}
            title="Switch to Organization Tree View"
          >
            <GitBranch size={13} />
            <span>Org Chart</span>
          </button>
          <button
            type="button"
            className={`nav-view-btn ${currentView === 'employee' ? 'active' : ''}`}
            onClick={() => onSelectView && onSelectView('employee')}
            title="Switch to Individual Talent & Performance Hub"
          >
            <User size={13} />
            <span>Talent Dossier</span>
          </button>
        </div>
      </div>

      {/* Center: Live Organization Headcount Badge */}
      <div className="nav-metrics">
        <div className="metric-pill metric-pill-blue" title="Current filled vs total active roles">
          <Users size={13} />
          <span>Headcount: <strong>{activeCount} / {totalRolesCount}</strong></span>
        </div>
      </div>

      {/* Right: Search, RBAC Governance, & Actions */}
      <div className="nav-right">
        {/* Search */}
        <div className="nav-search-wrapper">
          <Search size={13} className="nav-search-icon" />
          <input
            type="text"
            className="nav-search-input"
            placeholder="Search role or person..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              style={{
                position: 'absolute',
                right: '8px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                color: '#94a3b8',
                cursor: 'pointer',
              }}
            >
              <X size={12} />
            </button>
          )}
        </div>

        {/* PDPA Governance RBAC Persona Switcher */}
        <button
          type="button"
          className="nav-btn nav-btn-outline"
          onClick={onToggleUserRole}
          title={
            userRole === 'hr_admin'
              ? 'Viewing as HR Leadership (Full Access). Click to switch to PDPA Employee Mode.'
              : 'Viewing as Employee (PDPA Data Protected). Click to switch to HR Leadership.'
          }
          style={{
            fontSize: '0.72rem',
            padding: '0 10px',
            backgroundColor: userRole === 'hr_admin' ? '#ffffff' : '#f0fdf4',
            borderColor: userRole === 'hr_admin' ? '#bae6fd' : '#bbf7d0',
            color: userRole === 'hr_admin' ? '#0369a1' : '#15803d',
          }}
        >
          {userRole === 'hr_admin' ? (
            <ShieldCheck size={13} color="#0284c7" />
          ) : (
            <Lock size={13} color="#16a34a" />
          )}
          <span>{userRole === 'hr_admin' ? 'Role: HR Admin' : 'Role: PDPA Mode'}</span>
        </button>

        {/* Compare Diffs Modal Trigger */}
        <button
          className="nav-btn nav-btn-outline"
          onClick={onOpenDiffModal}
          title="Compare Snapshot Diffs & Structural Evolution"
          style={{
            color: '#0284c7',
            borderColor: '#bae6fd',
            backgroundColor: '#f0f9ff',
          }}
        >
          <GitCompare size={13} />
          <span>Compare Diffs</span>
        </button>

        {/* Ingest HR Event (AI / Manual) */}
        <button
          className="nav-btn nav-btn-blue"
          onClick={onOpenAiModal}
          title="Ingest HR Delta Event via AI Extraction or Manual Form"
        >
          <PlusCircle size={14} />
          <span>Ingest HR Event</span>
        </button>

        {/* Setel HRIS Sync / CSV Import */}
        <button
          className="nav-btn nav-btn-outline"
          onClick={onOpenCsvModal}
          title="Sync / Ingest HRIS CSV Dataset"
        >
          <RefreshCw size={13} />
          <span>Setel HRIS</span>
        </button>

        {/* Factory Reset to Default Initial Dataset */}
        <button
          type="button"
          className="nav-btn nav-btn-outline"
          onClick={onResetData}
          title="Reset dataset to factory default (clears LocalStorage)"
          style={{ padding: '0 8px', color: '#64748b' }}
        >
          <RotateCcw size={13} />
        </button>

        {/* Export Data */}
        <button
          className="nav-btn nav-btn-pink"
          onClick={onExportData}
          title="Export current snapshot as JSON / PDF"
        >
          <Download size={13} />
          <span>Export</span>
        </button>
      </div>
    </header>
  );
}
