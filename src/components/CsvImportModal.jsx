import React, { useState } from 'react';
import {
  Upload,
  X,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  FileText,
  ArrowRight,
} from 'lucide-react';

const SAMPLE_CSV = `employee,title,manager,department,effective_date
Ahmad Faiz,Head of Engineering,Head of Product & Experience,Engineering & Technology,2025-01-15
Tan Wei Ling,Senior Data Engineer,Head of Engineering,Data & Analytics,2025-02-01
Nurul Huda,Product Marketing Lead,Head of Product & Experience,Product & Experience,2025-02-15
Jason Lee,Backend Developer,,Engineering & Technology,2025-02-20
Farah Anis,Growth & Retention Specialist,Mesra Rewards Product Lead,Rewards & Loyalty,2025-03-01`;

export default function CsvImportModal({
  isOpen,
  onClose,
  onParseCsv,
  onApplyCsvEvents,
}) {
  const [csvContent, setCsvContent] = useState(SAMPLE_CSV);
  const [parseResult, setParseResult] = useState(null);
  const [activeTab, setActiveTab] = useState('editor');

  if (!isOpen) return null;

  const handleParse = () => {
    if (!csvContent.trim()) return;
    const result = onParseCsv(csvContent);
    setParseResult(result);
    setActiveTab('preview');
  };

  const handleApply = () => {
    if (!parseResult || !parseResult.events) return;

    // Dispatch each parsed event into the app state
    parseResult.events.forEach((ev) => {
      onApplyCsvEvents({
        eventType: ev.type,
        timestamp: ev.timestamp,
        roleTitle: ev.roleTitle,
        department: ev.department,
        employeeName: ev.employeeName,
        reportsToRoleId: 'r1', // Default link or root
        description: `Imported from HRIS CSV: ${ev.roleTitle} occupied by ${ev.employeeName || 'Vacant'}`,
      });
    });

    onClose();
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result || '';
        setCsvContent(text);
        const result = onParseCsv(text);
        setParseResult(result);
        setActiveTab('preview');
      };
      reader.readAsText(file);
    }
  };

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
            <FileSpreadsheet size={20} className="text-primary" />
            <span>HRIS CSV Batch Ingestion & Validator</span>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="modal-body">
          {/* Action Tabs */}
          <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' }}>
            <button
              className={`btn btn-sm ${activeTab === 'editor' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('editor')}
            >
              CSV Editor / Raw Text
            </button>
            <button
              className={`btn btn-sm ${activeTab === 'preview' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={handleParse}
            >
              Validation Preview {parseResult && `(${parseResult.totalRows} rows)`}
            </button>
            <button
              className="btn btn-secondary btn-sm"
              style={{ marginLeft: 'auto' }}
              onClick={() => {
                setCsvContent(SAMPLE_CSV);
                setParseResult(null);
                setActiveTab('editor');
              }}
            >
              <FileText size={12} />
              <span>Reset to Sample CSV</span>
            </button>
          </div>

          {activeTab === 'editor' ? (
            <div className="form-group">
              <label className="form-label">
                <span>Paste CSV Data or Choose File:</span>
                <label
                  htmlFor="csv-file-input"
                  style={{
                    color: '#2563eb',
                    cursor: 'pointer',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                  }}
                >
                  📁 Browse Local .csv File
                </label>
                <input
                  id="csv-file-input"
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleFileUpload}
                  style={{ display: 'none' }}
                />
              </label>

              <textarea
                className="form-textarea"
                rows={8}
                style={{ fontFamily: 'monospace', fontSize: '0.8125rem' }}
                value={csvContent}
                onChange={(e) => setCsvContent(e.target.value)}
                placeholder="employee,title,manager,department,effective_date"
              />

              <span className="form-hint">
                Accepted headers: <code>employee/name</code>, <code>title/role</code>, <code>manager/reports_to</code>, <code>department</code>, <code>effective_date/date</code>
              </span>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {/* Validation Summary Bar */}
              {parseResult && (
                <div style={{ display: 'flex', gap: '12px' }}>
                  <div
                    style={{
                      flex: 1,
                      padding: '10px 14px',
                      backgroundColor: '#f0fdf4',
                      border: '1px solid #bbf7d0',
                      borderRadius: '8px',
                      color: '#15803d',
                      fontSize: '0.8125rem',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <CheckCircle2 size={16} />
                    <span>
                      {parseResult.totalRows - parseResult.flaggedCount} Valid Records
                    </span>
                  </div>

                  {parseResult.flaggedCount > 0 && (
                    <div
                      style={{
                        flex: 1,
                        padding: '10px 14px',
                        backgroundColor: '#fffbeb',
                        border: '1px solid #fde68a',
                        borderRadius: '8px',
                        color: '#b45309',
                        fontSize: '0.8125rem',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <AlertTriangle size={16} />
                      <span>{parseResult.flaggedCount} Anomaly Flags</span>
                    </div>
                  )}
                </div>
              )}

              {/* Table Preview */}
              {parseResult && parseResult.events && (
                <div
                  style={{
                    maxHeight: '260px',
                    overflowY: 'auto',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                  }}
                >
                  <table className="integrity-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Role Title</th>
                        <th>Employee</th>
                        <th>Department</th>
                        <th>Validation</th>
                      </tr>
                    </thead>
                    <tbody>
                      {parseResult.events.map((row, idx) => (
                        <tr key={idx}>
                          <td style={{ fontFamily: 'monospace' }}>{row.timestamp}</td>
                          <td><strong>{row.roleTitle}</strong></td>
                          <td>{row.employeeName || 'Vacant'}</td>
                          <td>{row.department}</td>
                          <td>
                            {row.flagged ? (
                              <span
                                style={{
                                  color: '#b91c1c',
                                  fontSize: '0.72rem',
                                  fontWeight: 600,
                                }}
                              >
                                ⚠️ {row.flagReason}
                              </span>
                            ) : (
                              <span
                                style={{
                                  color: '#15803d',
                                  fontSize: '0.72rem',
                                  fontWeight: 600,
                                }}
                              >
                                ✓ Ready
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>

          {activeTab === 'editor' ? (
            <button className="btn btn-primary" onClick={handleParse}>
              <CheckCircle2 size={16} />
              <span>Validate & Preview CSV</span>
            </button>
          ) : (
            <button className="btn btn-primary" onClick={handleApply}>
              <Upload size={16} />
              <span>Apply {parseResult?.totalRows || 0} Records to Timeline</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
