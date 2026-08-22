import React from 'react';
import {
  ArrowRight,
  GitBranch,
  User,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import setelLogo from '../assets/setel-logo.png';

export default function LandingPage({ onEnterApp }) {
  return (
    <div className="landing-container">
      {/* Top Header */}
      <header className="landing-header">
        <div className="landing-brand">
          <img src={setelLogo} alt="Setel" className="landing-logo-img" />
          <div className="landing-brand-text">
            <span className="landing-brand-title">RoleFlow</span>
            <span className="landing-brand-sub">Setel Org & People Intelligence</span>
          </div>
        </div>

        <div className="landing-header-right">
          <span className="landing-track-badge">PETRONAS Lab 2 • People-Centric Tech</span>
          <button
            type="button"
            className="btn btn-primary landing-cta-btn-sm"
            onClick={onEnterApp}
          >
            <span>Enter App</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </header>

      {/* Main Hero Section */}
      <main className="landing-hero-section">
        {/* Glow background elements */}
        <div className="hero-glow-1" />
        <div className="hero-glow-2" />

        <div className="hero-content">
          <div className="hero-announcement-pill">
            <Sparkles size={13} color="#0284c7" />
            <span>Welcome to RoleFlow by Setel</span>
          </div>

          <h1 className="hero-headline">
            Mapping How <span className="text-gradient-blue">Roles & People</span> Evolve Over Time.
          </h1>

          <p className="hero-subtext">
            Reconstruct and visualize organizational change. Seamlessly trace role lifecycles and talent journeys with interactive time travel, multimodal AI ingestion, and executive reports.
          </p>

          {/* Primary Action Buttons */}
          <div className="hero-action-row">
            <button
              type="button"
              className="landing-launch-btn"
              onClick={onEnterApp}
            >
              <span>Launch RoleFlow Engine</span>
              <ArrowRight size={17} />
            </button>

            <div className="hero-stat-pill">
              <CheckCircle2 size={14} color="#16a34a" />
              <span>5 Core Departments • 30+ Positions Verified</span>
            </div>
          </div>
        </div>

        {/* Feature Highlights Grid */}
        <div className="landing-features-grid">
          <div className="feature-card">
            <div className="feature-icon-wrapper" style={{ backgroundColor: '#f0f9ff', color: '#0284c7' }}>
              <GitBranch size={20} />
            </div>
            <h3 className="feature-title">Event-Sourced Org Tree</h3>
            <p className="feature-desc">
              Interactive time travel reconstructing exact organizational hierarchy with 2-column stacked branch layout.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon-wrapper" style={{ backgroundColor: '#fdf2f8', color: '#db2777' }}>
              <User size={20} />
            </div>
            <h3 className="feature-title">Individual Talent Dossier</h3>
            <p className="feature-desc">
              Dedicated talent hub tracking career journeys, OKR appraisals, skill ratings, and reporting lines.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon-wrapper" style={{ backgroundColor: '#f5f3ff', color: '#7c3aed' }}>
              <Sparkles size={20} />
            </div>
            <h3 className="feature-title">Multimodal AI Ingestion</h3>
            <p className="feature-desc">
              Upload scanned letters, PDFs, or emails with instant vision AI extraction and verification.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon-wrapper" style={{ backgroundColor: '#f0fdf4', color: '#16a34a' }}>
              <ShieldCheck size={20} />
            </div>
            <h3 className="feature-title">PDPA & PDF Reports</h3>
            <p className="feature-desc">
              Role-based PDPA privacy data masking and board-ready 3-mode Executive PDF report exports.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-left">
          <strong>Setel Ventures Sdn Bhd</strong> • PETRONAS Group
          <span> — The Vertical, Bangsar South, Kuala Lumpur</span>
        </div>
        <div className="footer-right">
          <span>RoleFlow Organizational Intelligence Engine • Version 2.0</span>
        </div>
      </footer>
    </div>
  );
}
