import React, { useState } from 'react';
import {
  Sparkles,
  X,
  CheckCircle2,
  FileText,
  AlertCircle,
  Key,
  Layers,
  ArrowRight,
  Cpu,
} from 'lucide-react';

const SAMPLE_MEMOS = [
  {
    title: 'Promotion: Priya Nair (Design)',
    text: 'Internal Announcement: Effective 2025-03-15, Priya Nair is promoted from Product Designer to Lead Product Designer under Product & Experience, reporting to Head of Product & Experience.',
  },
  {
    title: 'Transfer: Marcus Vance (Engineering)',
    text: 'Organizational Notice: Commencing 2025-02-01, Marcus Vance is transferring to Payments & Wallet as Senior Backend Architect, reporting directly to Head of Payments & Wallet.',
  },
  {
    title: 'New Role Created: Fraud & AML Analyst',
    text: 'New Headcount Authorization: Effective 2025-04-01, creating a new role Fraud & AML Analyst under Risk, Compliance & Trust reporting to Head of Product & Experience.',
  },
  {
    title: 'Onboarding: Siti Rahmah (Mesra Rewards)',
    text: 'Welcome New Hire: Effective 2025-01-20, Siti Rahmah joins Setel as Loyalty Engagement Specialist under Rewards & Loyalty, reporting to Mesra Rewards Product Lead.',
  },
];

export default function AiExtractorModal({
  isOpen,
  onClose,
  onExtract,
  onApplyEvent,
}) {
  const [memoText, setMemoText] = useState(SAMPLE_MEMOS[0].text);
  const [apiKey, setApiKey] = useState(
    () => localStorage.getItem('roleflow_openrouter_key') || ''
  );
  const [model, setModel] = useState('google/gemini-2.5-flash');
  const [isLoading, setIsLoading] = useState(false);
  const [extractedData, setExtractedData] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleApiKeyChange = (val) => {
    setApiKey(val);
    localStorage.setItem('roleflow_openrouter_key', val);
  };

  const handleExtract = async () => {
    if (!memoText.trim()) {
      setErrorMsg('Please enter or select memo text to extract.');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');
    setExtractedData(null);

    try {
      const result = await onExtract({
        textPayload: memoText,
        apiKey: apiKey.trim() || undefined,
        model,
      });
      setExtractedData(result);
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message || 'Failed to extract event with AI.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApply = () => {
    if (!extractedData) return;
    onApplyEvent(extractedData);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div className="modal-title">
            <Sparkles size={20} className="text-primary" />
            <span>AI Unstructured Memo Extractor</span>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="modal-body">
          {/* Quick Presets */}
          <div className="form-group">
            <label className="form-label">
              <span>Quick Sample Memos:</span>
            </label>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {SAMPLE_MEMOS.map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setMemoText(sample.text);
                    setExtractedData(null);
                    setErrorMsg('');
                  }}
                >
                  <FileText size={12} />
                  <span>{sample.title}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Memo Textarea */}
          <div className="form-group">
            <label className="form-label">
              <span>Unstructured Memo / Letter / Email:</span>
              <span className="form-hint">Paste raw HR communication</span>
            </label>
            <textarea
              className="form-textarea"
              rows={4}
              value={memoText}
              onChange={(e) => setMemoText(e.target.value)}
              placeholder="e.g. Effective 2025-03-15, Priya Nair is promoted to Lead Product Designer..."
            />
          </div>

          {/* Model & API Key Configuration Accordion */}
          <div
            style={{
              padding: '12px',
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <div style={{ display: 'flex', gap: '12px' }}>
              <div style={{ flex: 1 }}>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>
                  <Cpu size={12} />
                  <span>AI Engine / Model:</span>
                </label>
                <select
                  className="form-select"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  style={{ fontSize: '0.8125rem' }}
                >
                  <option value="google/gemini-2.5-flash">Google Gemini 2.5 Flash</option>
                  <option value="anthropic/claude-3.5-sonnet">Anthropic Claude 3.5 Sonnet</option>
                  <option value="openai/gpt-4o-mini">OpenAI GPT-4o Mini</option>
                </select>
              </div>

              <div style={{ flex: 1 }}>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>
                  <Key size={12} />
                  <span>OpenRouter Key (Optional):</span>
                </label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="sk-or-v1-..."
                  value={apiKey}
                  onChange={(e) => handleApiKeyChange(e.target.value)}
                  style={{ fontSize: '0.8125rem' }}
                />
              </div>
            </div>
            <span style={{ fontSize: '0.7rem', color: '#64748b' }}>
              ℹ️ If no API key is provided, RoleFlow runs an intelligent zero-latency client extractor fallback.
            </span>
          </div>

          {/* Error Message */}
          {errorMsg && (
            <div
              style={{
                padding: '10px',
                backgroundColor: '#fef2f2',
                border: '1px solid #fecaca',
                borderRadius: '6px',
                color: '#b91c1c',
                fontSize: '0.8125rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <AlertCircle size={16} />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Extracted Structured Card */}
          {extractedData && (
            <div className="extracted-preview-box">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  color: '#1e40af',
                  fontWeight: 700,
                  fontSize: '0.875rem',
                  marginBottom: '6px',
                }}
              >
                <CheckCircle2 size={16} color="#2563eb" />
                <span>Extracted HR Delta Event Schema:</span>
              </div>

              <div className="extracted-grid">
                <div className="extracted-item">
                  <strong>Event Type:</strong>
                  <span>{extractedData.eventType}</span>
                </div>
                <div className="extracted-item">
                  <strong>Effective Date:</strong>
                  <span>{extractedData.timestamp}</span>
                </div>
                <div className="extracted-item">
                  <strong>Role Title:</strong>
                  <span>{extractedData.roleTitle}</span>
                </div>
                <div className="extracted-item">
                  <strong>Department:</strong>
                  <span>{extractedData.department}</span>
                </div>
                <div className="extracted-item">
                  <strong>Employee:</strong>
                  <span>{extractedData.employeeName || 'Vacant / Unassigned'}</span>
                </div>
                <div className="extracted-item">
                  <strong>Reports To:</strong>
                  <span>{extractedData.reportsToRoleTitle || 'Direct / Default'}</span>
                </div>
              </div>

              <div style={{ marginTop: '6px', fontSize: '0.8125rem', color: '#334155' }}>
                <strong>Summary:</strong> {extractedData.description}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>

          {!extractedData ? (
            <button
              className="btn btn-primary"
              onClick={handleExtract}
              disabled={isLoading}
            >
              <Sparkles size={16} />
              <span>{isLoading ? 'Extracting with AI...' : 'Parse & Extract Event'}</span>
            </button>
          ) : (
            <button className="btn btn-primary" onClick={handleApply}>
              <CheckCircle2 size={16} />
              <span>Apply to Organization Timeline</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
