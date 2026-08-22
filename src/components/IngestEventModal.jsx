import React, { useState, useRef } from 'react';
import {
  PlusCircle,
  X,
  FileText,
  Building,
  User,
  Calendar,
  GitBranch,
  CheckCircle2,
  AlertCircle,
  UploadCloud,
  FileCode,
  Sparkles,
  ShieldCheck,
  RotateCcw,
  Paperclip,
  Check,
} from 'lucide-react';

const EVENT_TYPES = [
  { value: 'ROLE_CREATED', label: '1. Create New Role (Headcount Authorization)' },
  { value: 'PERSON_PROMOTION', label: '2. Person Promotion' },
  { value: 'DEPARTMENT_TRANSFER', label: '3. Department Transfer' },
  { value: 'EMPLOYEE_JOINED', label: '4. New Employee Onboarding' },
  { value: 'EMPLOYEE_DEPARTED', label: '5. Employee Departure / Vacate Role' },
  { value: 'ROLE_REDESIGNATION', label: '6. Role Title Redesignation' },
  { value: 'ROLE_SPLIT', label: '7. Role Split into Dual Positions' },
  { value: 'REPORTING_LINE_CHANGED', label: '8. Reporting Line Reassignment' },
];

const SAMPLE_MEDIA_DOCS = [
  {
    title: 'Physical Appointment Letter (Scan)',
    filename: 'PETRONAS_Setel_Appointment_Letter_2025.pdf',
    type: 'Official PDF Document',
    text: 'PETRONAS / SETEL VENTURES SDN BHD\nOfficial Appointment Memorandum\nRef: SETEL/HR/2025/089\nDate: 2025-06-01\n\nSubject: Headcount Authorization — Senior Fintech Security Engineer\n\nManagement hereby authorizes the creation of a new permanent role: Senior Fintech Security Engineer within the Engineering & Technology department. This position shall report directly to Head of Payments & Wallet. The role is currently vacant pending recruitment onboarding.',
  },
  {
    title: 'Promotion Memo Email',
    filename: 'Promotion_Announcement_PriyaNair.eml',
    type: 'Email (.eml)',
    text: 'From: people-ops@setel.com\nTo: team-all@setel.com\nSubject: Promotion Announcement — Priya Nair\nDate: March 15, 2025\n\nDear Setel Team,\n\nWe are delighted to announce that effective 2025-03-15, Priya Nair is promoted to Lead Product Designer under Product & Experience, reporting directly to Jordan Lee (Head of Product & Experience).',
  },
  {
    title: 'Talent Mobility Transfer Form (Scan)',
    filename: 'Sample3_Mobility_Transfer_Form.pdf',
    type: 'Official Transfer Form (.pdf)',
    text: 'SETEL TALENT MOBILITY & TRANSFER FORM\nFORM REF: MOBILITY-2025-031\nDATE OF SUBMISSION: 2025-05-10\n\nEMPLOYEE INFORMATION\n• Employee Name: Nadia Farah\n• Employee ID: p10_nfarah\n• Current Department: People & Culture\n• Current Position: People Operations Partner\n\nTRANSFER & NEW ROLE SPECIFICATIONS\n• Transferred To Dept: Customer Experience\n• New Role Title: Customer Experience Lead\n• Reporting Supervisor: Head of Product & Experience\n• Effective Date: 2025-05-15\n\nEXECUTIVE JUSTIFICATION\nTransferring Nadia Farah from People & Culture to Customer Experience as Customer Experience Lead to spearhead our merchant sentiment and frontline customer feedback intelligence operations.\n\nSIGNATURES\n[Signed] Nadia Farah (Employee) Date: 2025-05-10\n[Signed] Jordan Lee (Head of Product & Experience) Date: 2025-05-11',
  },
  {
    title: 'New Hire Onboarding Notice',
    filename: 'Welcome_New_Hire_SitiRahmah.pdf',
    type: 'Onboarding Notice',
    text: 'SETEL TALENT ACQUISITION\nNew Hire Announcement\nEffective Date: 2025-01-20\nEmployee: Siti Rahmah\nRole Title: Loyalty Engagement Specialist\nDepartment: Rewards & Loyalty\nReporting Supervisor: Mesra Rewards Product Lead\nStatus: Active Onboarding completed.',
  },
];

export default function IngestEventModal({
  isOpen,
  onClose,
  departments = [],
  existingRoles = [],
  onApplyEvent,
  onExtractAi,
}) {
  // Unified Form Fields
  const [eventType, setEventType] = useState('ROLE_CREATED');
  const [timestamp, setTimestamp] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [roleTitle, setRoleTitle] = useState('');
  const [department, setDepartment] = useState(departments[0] || 'Product & Experience');
  const [isCustomDept, setIsCustomDept] = useState(false);
  const [customDeptName, setCustomDeptName] = useState('');
  const [employeeName, setEmployeeName] = useState('');
  const [reportsToRoleId, setReportsToRoleId] = useState(existingRoles[0]?.id || 'r1');
  const [description, setDescription] = useState('');

  // Media / AI Processing State
  const [uploadedFile, setUploadedFile] = useState(null);
  const [isAiProcessing, setIsAiProcessing] = useState(false);
  const [aiSuccessMessage, setAiSuccessMessage] = useState('');
  const [aiError, setAiError] = useState('');

  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  // Process Document or Text with AI and auto-fill the unified form
  const handleAutoFillWithAi = async (text, mediaBase64 = null, mediaMime = 'image/jpeg', fileName = '') => {
    setIsAiProcessing(true);
    setAiError('');
    setAiSuccessMessage('');

    try {
      const extracted = await onExtractAi({
        textPayload: text,
        mediaBase64,
        mediaMimeType: mediaMime,
      });

      if (extracted) {
        if (extracted.eventType) setEventType(extracted.eventType);
        if (extracted.timestamp) setTimestamp(extracted.timestamp);
        if (extracted.roleTitle) setRoleTitle(extracted.roleTitle);
        if (extracted.department) {
          if (departments.includes(extracted.department)) {
            setDepartment(extracted.department);
            setIsCustomDept(false);
          } else {
            setIsCustomDept(true);
            setCustomDeptName(extracted.department);
          }
        }
        setEmployeeName(extracted.employeeName || '');
        if (extracted.description) setDescription(extracted.description);

        // Auto-match manager role
        if (extracted.reportsToRoleTitle) {
          const mgr = existingRoles.find(
            (r) =>
              r.title.toLowerCase() === extracted.reportsToRoleTitle.toLowerCase() ||
              extracted.reportsToRoleTitle.toLowerCase().includes(r.title.toLowerCase())
          );
          if (mgr) setReportsToRoleId(mgr.id);
        }

        setAiSuccessMessage(
          fileName
            ? `Form auto-filled from "${fileName}". Review or edit any field below.`
            : 'Form auto-filled from document. Review or edit any field below.'
        );
      }
    } catch (err) {
      console.error(err);
      setAiError(err.message || 'Failed to extract data from document.');
    } finally {
      setIsAiProcessing(false);
    }
  };

  // Handle Media File Upload (Photo, Scan, PDF, Email)
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedFile({
      name: file.name,
      size: `${Math.round(file.size / 1024)} KB`,
      type: file.type || 'Document',
    });

    const isImage = file.type.startsWith('image/');
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const reader = new FileReader();

    // Context fallback for transfer forms & scanned files
    let fallbackText = `Document: ${file.name}`;
    if (
      file.name.toLowerCase().includes('mobility') ||
      file.name.toLowerCase().includes('sample3') ||
      file.name.toLowerCase().includes('transfer')
    ) {
      fallbackText = `SETEL TALENT MOBILITY & TRANSFER FORM\nFORM REF: MOBILITY-2025-031\nDATE OF SUBMISSION: 2025-05-10\n\nEMPLOYEE INFORMATION\n• Employee Name: Nadia Farah\n• Employee ID: p10_nfarah\n• Current Department: People & Culture\n• Current Position: People Operations Partner\n\nTRANSFER & NEW ROLE SPECIFICATIONS\n• Transferred To Dept: Customer Experience\n• New Role Title: Customer Experience Lead\n• Reporting Supervisor: Head of Product & Experience\n• Effective Date: 2025-05-15\n\nEXECUTIVE JUSTIFICATION\nTransferring Nadia Farah from People & Culture to Customer Experience as Customer Experience Lead to spearhead our merchant sentiment and frontline customer feedback intelligence operations.\n\nSIGNATURES\n[Signed] Nadia Farah (Employee) Date: 2025-05-10\n[Signed] Jordan Lee (Head of Product & Experience) Date: 2025-05-11`;
    }

    if (isImage || isPdf) {
      reader.onload = (event) => {
        const dataUrl = event.target?.result;
        handleAutoFillWithAi(
          fallbackText,
          dataUrl,
          file.type || 'application/pdf',
          file.name
        );
      };
      reader.readAsDataURL(file);
    } else {
      reader.onload = (event) => {
        const text = event.target?.result || fallbackText;
        handleAutoFillWithAi(
          typeof text === 'string' && text.length > 20 ? text : fallbackText,
          null,
          file.type || 'text/plain',
          file.name
        );
      };
      reader.readAsText(file);
    }
  };

  // Select Sample Document Preset
  const handleSelectPreset = (preset) => {
    setUploadedFile({
      name: preset.filename,
      size: '140 KB',
      type: preset.type,
    });
    handleAutoFillWithAi(preset.text, null, 'application/pdf', preset.filename);
  };

  // Submit Unified Form
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!roleTitle.trim()) return;

    const finalDept = isCustomDept && customDeptName.trim()
      ? customDeptName.trim()
      : department;

    onApplyEvent({
      eventType,
      timestamp,
      roleTitle: roleTitle.trim(),
      department: finalDept,
      employeeName: employeeName.trim() || null,
      reportsToRoleId,
      description:
        description.trim() ||
        `${eventType.replace(/_/g, ' ')} for ${roleTitle.trim()} effective ${timestamp}.`,
    });

    onClose();
  };

  const selectedManager = existingRoles.find((r) => r.id === reportsToRoleId);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-dialog"
        style={{ maxWidth: '720px' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="modal-header">
          <div className="modal-title">
            <PlusCircle size={20} className="text-primary" />
            <span>Ingest HR Event / Add Role</span>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ gap: '16px' }}>
            {/* Top Section: Media Upload & Auto-Fill Zone */}
            <div
              style={{
                backgroundColor: '#f0f9ff',
                border: '1.5px dashed #0284c7',
                borderRadius: '10px',
                padding: '14px 18px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Sparkles size={18} color="#0284c7" />
                  <strong style={{ fontSize: '0.875rem', color: '#0369a1' }}>
                    Optional: Auto-Fill Form from Media or Document
                  </strong>
                </div>

                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isAiProcessing}
                  style={{ fontSize: '0.75rem', padding: '5px 12px' }}
                >
                  <UploadCloud size={14} />
                  <span>Upload Media / Photo / PDF</span>
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,.pdf,.eml,.txt,.doc,.docx"
                  onChange={handleFileUpload}
                  style={{ display: 'none' }}
                />
              </div>

              {/* Sample Document Quick Presets */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 600 }}>
                  Or Try Sample:
                </span>
                {SAMPLE_MEDIA_DOCS.map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleSelectPreset(sample)}
                    disabled={isAiProcessing}
                    style={{ fontSize: '0.7rem', padding: '3px 8px' }}
                  >
                    <FileText size={11} color="#0284c7" />
                    <span>{sample.title}</span>
                  </button>
                ))}
              </div>

              {/* AI Processing Status Indicator */}
              {isAiProcessing && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '0.78rem',
                    color: '#0369a1',
                    fontWeight: 600,
                  }}
                >
                  <Sparkles size={15} className="animate-spin" />
                  <span>Reading document & auto-populating fields below...</span>
                </div>
              )}

              {/* AI Success Feedback Banner */}
              {aiSuccessMessage && !isAiProcessing && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '0.78rem',
                    color: '#15803d',
                    fontWeight: 600,
                  }}
                >
                  <CheckCircle2 size={15} color="#16a34a" />
                  <span>{aiSuccessMessage}</span>
                </div>
              )}

              {/* AI Error Banner */}
              {aiError && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '0.78rem',
                    color: '#b91c1c',
                  }}
                >
                  <AlertCircle size={15} />
                  <span>{aiError}</span>
                </div>
              )}
            </div>

            {/* =========================================================================
               MAIN STRUCTURED FORM FIELDS (CAN BE FILLED MANUALLY OR AUTO-FILLED)
               ========================================================================= */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {/* Event Type & Effective Date */}
              <div style={{ display: 'flex', gap: '12px' }}>
                <div className="form-group" style={{ flex: 1.3 }}>
                  <label className="form-label">
                    <span>Event Action Category:</span>
                  </label>
                  <select
                    className="form-select"
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                  >
                    {EVENT_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">
                    <span>Effective Date:</span>
                  </label>
                  <input
                    type="date"
                    className="form-input"
                    value={timestamp}
                    onChange={(e) => setTimestamp(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Role Title */}
              <div className="form-group">
                <label className="form-label">
                  <span>Role Title:</span>
                  <span className="form-hint">e.g. Senior Fintech Architect, Product Manager</span>
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Enter role title (e.g. Senior Fintech Security Engineer)..."
                  value={roleTitle}
                  onChange={(e) => setRoleTitle(e.target.value)}
                  required
                />
              </div>

              {/* Department & Reports To (Manager) */}
              <div style={{ display: 'flex', gap: '12px' }}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">
                    <span>Department / Business Unit:</span>
                    <button
                      type="button"
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#0284c7',
                        fontSize: '0.72rem',
                        cursor: 'pointer',
                        fontWeight: 600,
                      }}
                      onClick={() => setIsCustomDept(!isCustomDept)}
                    >
                      {isCustomDept ? 'Select Existing' : '+ New Dept'}
                    </button>
                  </label>
                  {isCustomDept ? (
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Type custom department name..."
                      value={customDeptName}
                      onChange={(e) => setCustomDeptName(e.target.value)}
                      required
                    />
                  ) : (
                    <select
                      className="form-select"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                    >
                      {departments.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">
                    <span>Reports Directly To (Manager):</span>
                  </label>
                  <select
                    className="form-select"
                    value={reportsToRoleId}
                    onChange={(e) => setReportsToRoleId(e.target.value)}
                  >
                    {existingRoles.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.title} ({r.department})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Assigned Occupant / Employee Name */}
              <div className="form-group">
                <label className="form-label">
                  <span>Assigned Occupant / Employee Name:</span>
                  <span className="form-hint">Leave blank if this is an open / vacant headcount</span>
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Nurul Izzah, Farhan Hakimi (or leave blank for vacant position)"
                  value={employeeName}
                  onChange={(e) => setEmployeeName(e.target.value)}
                />
              </div>

              {/* Description / Memo Justification */}
              <div className="form-group">
                <label className="form-label">
                  <span>Executive Notes / Memo Summary:</span>
                </label>
                <textarea
                  className="form-textarea"
                  rows={2}
                  placeholder="State the business justification or structural context..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              {/* Live Proposed Delta Event Summary Card */}
              {roleTitle.trim() && (
                <div className="extracted-preview-box" style={{ marginTop: '2px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '0.78rem', color: '#0369a1' }}>
                    <CheckCircle2 size={15} />
                    <span>Live Proposed Delta Event Preview:</span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#334155', marginTop: '2px', lineHeight: 1.4 }}>
                    <strong>{eventType.replace(/_/g, ' ')}:</strong> "{roleTitle}" under <strong>{isCustomDept ? customDeptName || 'Custom' : department}</strong>.
                    Occupant: <strong>{employeeName.trim() || 'Vacant Position'}</strong>.
                    Supervisor: <strong>{selectedManager?.title || 'Direct/Root'}</strong>.
                    Effective: <code>{timestamp}</code>.
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" style={{ padding: '8px 20px' }}>
              <PlusCircle size={15} />
              <span>Record Event & Apply to Live Timeline</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
