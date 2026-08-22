/**
 * Event-sourcing reducer engine for RoleFlow (Setel Labs)
 * Takes complete events dataset and target date, replays deltas up to targetDate,
 * and produces current active nodes, edges, flag alerts, and timeline drawer histories.
 */

export function getOrgStateAtDate(eventsData, targetDate) {
  const { roles = [], people = [], departments = [], timelineEvents = [] } = eventsData || {};

  // Fast lookup maps
  const deptMap = new Map((departments || []).map((d) => [d.id, d.name]));
  const roleMetaMap = new Map(roles.map((r) => [r.id, r]));
  const personMetaMap = new Map(people.map((p) => [p.id, p]));

  // Active state maps at target date
  const activeRolesMap = new Map();
  const historyByRole = new Map();
  const historyByPerson = new Map();

  // Filter events up to target date & sort chronologically
  const activeEvents = timelineEvents
    .filter((e) => e.timestamp <= targetDate)
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp));

  // Detect conflicting event dates for same role/person
  const eventConflictMap = new Map();
  activeEvents.forEach((ev) => {
    const key = `${ev.roleId}-${ev.occupantId || 'vacant'}-${ev.type}`;
    if (eventConflictMap.has(key)) {
      const prevEv = eventConflictMap.get(key);
      const dayDiff = Math.abs(
        (new Date(ev.timestamp) - new Date(prevEv.timestamp)) / (1000 * 60 * 60 * 24)
      );
      if (dayDiff <= 14 && ev.eventId !== prevEv.eventId) {
        ev.isConflict = true;
        ev.conflictReason = `Conflicting record dated ${prevEv.timestamp} exists for same event.`;
      }
    } else {
      eventConflictMap.set(key, ev);
    }
  });

  // Replay deltas
  activeEvents.forEach((event) => {
    const roleMeta = roleMetaMap.get(event.roleId) || {
      id: event.roleId,
      title: `Role ${event.roleId}`,
      department: 'Setel Org',
    };

    const departmentName = roleMeta.departmentId
      ? deptMap.get(roleMeta.departmentId) || roleMeta.department || 'Setel Org'
      : roleMeta.department || 'Setel Org';

    // Track Role History
    if (!historyByRole.has(event.roleId)) {
      historyByRole.set(event.roleId, []);
    }
    historyByRole.get(event.roleId).push(event);

    // Track Person History
    if (event.occupantId) {
      if (!historyByPerson.has(event.occupantId)) {
        historyByPerson.set(event.occupantId, []);
      }
      historyByPerson.get(event.occupantId).push(event);
    }

    // Apply delta to state
    switch (event.type) {
      case 'INITIAL_STATE':
      case 'ROLE_CREATED':
      case 'ROLE_REDESIGNATION':
      case 'ROLE_SPLIT':
      case 'DEPARTMENT_TRANSFER':
      case 'PERSON_PROMOTION':
      case 'REPORTING_LINE_CHANGED':
      case 'EMPLOYEE_JOINED':
        activeRolesMap.set(event.roleId, {
          id: event.roleId,
          title: roleMeta.title,
          department: departmentName,
          occupantId: event.occupantId || null,
          reportsToRoleId: event.reportsToRoleId,
          lastUpdated: event.timestamp,
          lastEventType: event.type,
          lastEventId: event.eventId,
          flagged: Boolean(event.isConflict),
          flagReason: event.conflictReason || null,
        });
        break;

      case 'EMPLOYEE_DEPARTED':
        if (activeRolesMap.has(event.roleId)) {
          const current = activeRolesMap.get(event.roleId);
          activeRolesMap.set(event.roleId, {
            ...current,
            occupantId: null,
            lastUpdated: event.timestamp,
            lastEventType: event.type,
          });
        }
        break;

      case 'ROLE_RETIRED':
        activeRolesMap.delete(event.roleId);
        break;

      default:
        break;
    }
  });

  // Construct Nodes & Validate Flags
  const nodes = [];
  const edges = [];
  let flaggedCount = 0;

  activeRolesMap.forEach((roleState, roleId) => {
    const occupant = roleState.occupantId
      ? personMetaMap.get(roleState.occupantId) || null
      : null;

    let flagged = roleState.flagged;
    let flagReason = roleState.flagReason;

    // Check 1: Missing manager reference for non-root roles
    if (roleState.reportsToRoleId && !activeRolesMap.has(roleState.reportsToRoleId)) {
      flagged = true;
      flagReason = flagReason
        ? `${flagReason} | Missing/unresolved manager role reference.`
        : 'Unresolved reporting line (missing manager reference).';
    }

    // Check 2: Unresolved person ID
    if (roleState.occupantId && !occupant) {
      flagged = true;
      flagReason = flagReason
        ? `${flagReason} | Occupant ID '${roleState.occupantId}' not found.`
        : `Unresolved occupant record ('${roleState.occupantId}').`;
    }

    if (flagged) {
      flaggedCount++;
    }

    const avatarUrl = occupant
      ? occupant.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(occupant.name)}`
      : null;

    nodes.push({
      id: roleId,
      title: roleState.title,
      department: roleState.department,
      occupant: occupant
        ? {
            id: occupant.id,
            name: occupant.name,
            initials: occupant.initials || occupant.name.substring(0, 2).toUpperCase(),
            avatar: avatarUrl,
          }
        : null,
      reportsToRoleId: roleState.reportsToRoleId,
      flagged,
      flagReason,
      lastUpdated: roleState.lastUpdated,
      lastEventType: roleState.lastEventType,
    });

    // Create edge if valid parent exists
    if (roleState.reportsToRoleId && activeRolesMap.has(roleState.reportsToRoleId)) {
      edges.push({
        id: `e-${roleState.reportsToRoleId}-${roleId}`,
        source: roleState.reportsToRoleId,
        target: roleId,
      });
    }
  });

  // Count structural changes in active period (last 6 months relative to targetDate)
  const targetTime = new Date(targetDate).getTime();
  const sixMonthsPrior = targetTime - 180 * 24 * 60 * 60 * 1000;
  const changesInPeriod = activeEvents.filter((ev) => {
    const evTime = new Date(ev.timestamp).getTime();
    return evTime >= sixMonthsPrior && evTime <= targetTime;
  }).length;

  return {
    targetDate,
    nodes,
    edges,
    activeCount: nodes.filter((n) => n.occupant !== null).length,
    totalRolesCount: nodes.length,
    flaggedCount,
    changesInPeriod,
    historyByRole: Object.fromEntries(historyByRole),
    historyByPerson: Object.fromEntries(historyByPerson),
  };
}
