import React from 'react';

export default function FilterToolbar({
  departmentsList = [],
  selectedDepartment = 'ALL',
  onSelectDepartment,
}) {
  return (
    <div className="sub-toolbar">
      {/* Horizontally scrolling department pills */}
      <div className="dept-pill-scroller">
        <button
          className={`dept-filter-btn ${selectedDepartment === 'ALL' ? 'active' : ''}`}
          onClick={() => onSelectDepartment('ALL')}
        >
          All Depts
        </button>
        {departmentsList.map((dept) => (
          <button
            key={dept}
            className={`dept-filter-btn ${
              selectedDepartment.toLowerCase() === dept.toLowerCase() ? 'active' : ''
            }`}
            onClick={() => onSelectDepartment(dept)}
          >
            {dept}
          </button>
        ))}
      </div>
    </div>
  );
}
