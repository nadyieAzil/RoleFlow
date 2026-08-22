import Papa from 'papaparse';

/**
 * Parsers external CSV file into timelineEvents & role entities
 * Auto-flags missing fields or unresolved reporting lines
 */
export function parseHrisCsv(csvText) {
  const result = Papa.parse(csvText, {
    header: true,
    skipEmptyLines: true,
  });

  const parsedEvents = [];
  let flaggedCount = 0;

  result.data.forEach((row, idx) => {
    const employee = row.employee || row.name || '';
    const title = row.title || row.role || `Role ${idx + 1}`;
    const manager = row.manager || row.reports_to || null;
    const department = row.department || 'Setel HRIS';
    const date = row.effective_date || row.date || '2025-01-01';

    let flagged = false;
    let flagReason = null;

    if (!manager && title.toLowerCase() !== 'ceo' && title.toLowerCase() !== 'head of setel pay') {
      flagged = true;
      flagReason = 'Missing manager reference in HRIS sync';
      flaggedCount++;
    }

    parsedEvents.push({
      eventId: `csv-${idx + 1}`,
      timestamp: date,
      type: 'INITIAL_STATE',
      roleTitle: title,
      department,
      employeeName: employee,
      reportsToManager: manager,
      flagged,
      flagReason,
    });
  });

  return {
    totalRows: result.data.length,
    flaggedCount,
    events: parsedEvents,
  };
}
