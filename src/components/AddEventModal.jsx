import React, { useState } from 'react';
import {
  Plus,
  X,
  Calendar,
  Briefcase,
  User,
  Building,
  GitBranch,
  FileText,
} from 'lucide-react';

const EVENT_TYPES = [
  { value: 'PERSON_PROMOTION', label: 'Person Promotion' },
  { value: 'ROLE_CREATED', label: 'New Role Created' },
  { value: 'ROLE_REDESIGNATION', label: 'Role Redesignation / Title Change' },
  { value: 'DEPARTMENT_TRANSFER', label: 'Department Transfer' },
  { value: 'EMPLOYEE_JOINED', label: 'New Employee Onboarded' },
  { value: 'EMPLOYEE_DEPARTED', label: 'Employee Vacated / Departed' },
  { value: 'ROLE_SPLIT', label: 'Role Split into Dual Positions' },
  { value: 'REPORTING_LINE_CHANGED', label: 'Reporting Line Reassignment' },
];

export default function AddEventModal({
  isOpen,
  onClose,
  departments = [],
  existingRoles = [],
  onAddEvent,
}) {
  const [eventType, setEventType] = useState('PERSON_PROMOTION');
  const [timestamp, setTimestamp] = useState('2025-04-01');
  const [roleTitle, setRoleTitle] = useState('');
  const [department, setDepartment] = useState('Product & Experience');
  const [employeeName, setEmployeeName] = useState('');
  const [reportsToRoleId, setReportsToRoleId] = useState('r1');
  const [description, setDescription] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!roleTitle.trim()) return;

    onAddEvent({
      eventType,
      timestamp,
      roleTitle: roleTitle.trim(),
      department,
      employeeName: employeeName.trim() || null,
      reportsToRoleId,
      description: description.trim() || `${eventType.replace(/_/g, ' ')} effective ${timestamp}.`,
    });

    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div className="modal-title">
            <Plus size={20} className="text-primary" />
            <span>Create HR Delta Event</span>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {/* Event Type & Date */}
            <div style={{ display: 'flex', gap: '12px' }}>
              <div className="form-group" style={{ flex: 1.2 }}>
                <label className="form-label">
                  <span>Event Category:</span>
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
              </label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Senior Fintech Architect"
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                required
              />
            </div>

            {/* Department & Reports To */}
            <div style={{ display: 'flex', gap: '12px' }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">
                  <span>Department:</span>
                </label>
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
              </div>

              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">
                  <span>Reports To:</span>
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

            {/* Employee Name */}
            <div className="form-group">
              <label className="form-label">
                <span>Occupant Name (Leave blank if vacant):</span>
              </label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Nurul Izzah"
                value={employeeName}
                onChange={(e) => setEmployeeName(e.target.value)}
              />
            </div>

            {/* Description */}
            <div className="form-group">
              <label className="form-label">
                <span>Description / Executive Notes:</span>
              </label>
              <textarea
                className="form-textarea"
                rows={2}
                placeholder="Details of the promotion or structural modification..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>

          {/* Footer */}
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              <Plus size={16} />
              <span>Record Event & Update Timeline</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
