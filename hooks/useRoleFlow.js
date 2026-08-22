import { useState, useMemo, useCallback, useEffect } from 'react';
import initialMockEventsData from '../data/mockEventsNew.json';
import { getOrgStateAtDate } from '../lib/reducer.js';
import { getLayoutedElements } from '../lib/layout.js';
import { parseHrisCsv } from '../lib/csvParser.js';
import { extractHrEventWithAi } from '../lib/openRouterApi.js';

const STORAGE_KEY = 'roleflow_dataset_persistent_v3';

/**
 * Headless Hook for RoleFlow Business Logic & State Management
 * 
 * Provides:
 * - Persistent storage with LocalStorage & Factory Reset
 * - Event sourcing reducer replay at any historical date
 * - Dagre + 2-Column Stacked Tree Layout
 * - Department and query-based search & filtering
 * - Position node selection & inspector tracking
 * - Cross-view connection highlight state
 * - Time travel controls (dates list, jump, next, prev)
 * - Ingesting new structured / AI-extracted HR event deltas
 * - Ingesting CSV records
 */
export function useRoleFlow(initialData = initialMockEventsData) {
  // Initialize from LocalStorage or default initialData
  const [dataset, setDataset] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.roles) && Array.isArray(parsed.timelineEvents)) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Could not read saved dataset from localStorage:', e);
    }
    return initialData;
  });

  // Save to LocalStorage whenever dataset changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataset));
    } catch (e) {
      console.warn('Could not persist dataset to localStorage:', e);
    }
  }, [dataset]);

  // Initialize to the first real date in the dataset so indexOf() never returns -1
  const [currentDate, setCurrentDate] = useState(() => {
    const events = (initialData?.timelineEvents || []);
    const dates = Array.from(new Set(events.map((e) => e.timestamp))).sort();
    return dates[0] || '2024-01-01';
  });
  const [selectedNodeId, setSelectedNodeId] = useState('r1');
  const [highlightedNodeId, setHighlightedNodeId] = useState(null);
  const [highlightedPersonId, setHighlightedPersonId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('ALL');

  // 1. Replay event sourcing reducer for currentDate
  const orgState = useMemo(() => {
    return getOrgStateAtDate(dataset, currentDate);
  }, [dataset, currentDate]);

  // 2. 2-Column Stacked Tree Coordinates
  const layoutedData = useMemo(() => {
    return getLayoutedElements(orgState.nodes, orgState.edges);
  }, [orgState]);

  // 3. Unique departments list
  const departmentsList = useMemo(() => {
    const depts = new Set(orgState.nodes.map((n) => n.department).filter(Boolean));
    return Array.from(depts);
  }, [orgState.nodes]);

  // 4. Chronologically sorted timeline dates available in dataset
  const availableDates = useMemo(() => {
    const dateSet = new Set((dataset.timelineEvents || []).map((e) => e.timestamp));
    return Array.from(dateSet).sort();
  }, [dataset]);

  // 5. Search & Department Filtered Nodes
  const displayedNodes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return layoutedData.nodes.map((node) => {
      const matchRole = !q || node.title.toLowerCase().includes(q);
      const matchPerson = !q || Boolean(node.occupant?.name.toLowerCase().includes(q));
      const matchDeptQuery = !q || node.department.toLowerCase().includes(q);
      const isSearchMatch = (matchRole || matchPerson || matchDeptQuery) && Boolean(q);

      const isDeptMatch =
        selectedDepartment === 'ALL' ||
        node.department.toLowerCase() === selectedDepartment.toLowerCase();

      return {
        ...node,
        isSearchMatch: isSearchMatch || (selectedDepartment !== 'ALL' && isDeptMatch),
        isDeptMatch,
      };
    });
  }, [layoutedData.nodes, searchQuery, selectedDepartment]);

  // 6. Currently selected node object
  const selectedNode = useMemo(() => {
    return layoutedData.nodes.find((n) => n.id === selectedNodeId) || null;
  }, [layoutedData.nodes, selectedNodeId]);

  // 7. Cross-view connection highlight handler
  const triggerConnectionHighlight = useCallback(({ roleId, personId, durationMs = 4500 }) => {
    setHighlightedNodeId(roleId);
    setHighlightedPersonId(personId);

    setTimeout(() => {
      setHighlightedNodeId(null);
      setHighlightedPersonId(null);
    }, durationMs);
  }, []);

  // 8. Ingest HR Event Delta (Structured or from AI parser)
  const addHrEvent = useCallback((newEvent) => {
    setDataset((prevDataset) => {
      const newRoles = [...(prevDataset.roles || [])];
      const newPeople = [...(prevDataset.people || [])];
      const newDepartments = [...(prevDataset.departments || [])];
      const newEvents = [...(prevDataset.timelineEvents || [])];

      // Handle Department
      let deptName = newEvent.department || 'Product & Design';
      let deptObj = newDepartments.find(
        (d) => d.name.toLowerCase() === deptName.toLowerCase()
      );
      if (!deptObj) {
        deptObj = {
          id: `d${newDepartments.length + 1}`,
          name: deptName,
        };
        newDepartments.push(deptObj);
      }

      // Find or create role
      let role = newRoles.find(
        (r) => r.title.toLowerCase() === newEvent.roleTitle.toLowerCase()
      );
      if (!role) {
        role = {
          id: `r${newRoles.length + 1}`,
          title: newEvent.roleTitle,
          departmentId: deptObj.id,
          department: deptObj.name,
        };
        newRoles.push(role);
      }

      // Find or create person if employeeName provided
      let person = null;
      if (newEvent.employeeName && newEvent.employeeName.trim() !== '') {
        const cleanName = newEvent.employeeName.trim();
        person = newPeople.find(
          (p) => p.name.toLowerCase() === cleanName.toLowerCase()
        );
        if (!person) {
          const initials = cleanName
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .substring(0, 2);
          person = {
            id: `p_${cleanName.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
            name: cleanName,
            initials: initials || 'EM',
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
              cleanName
            )}`,
          };
          newPeople.push(person);
        }
      }

      // Resolve reportsToRoleId
      let reportsTo = newEvent.reportsToRoleId || 'r2';
      if (newEvent.reportsToRoleTitle && !newEvent.reportsToRoleId) {
        const mgrRole = newRoles.find(
          (r) =>
            r.title.toLowerCase() === newEvent.reportsToRoleTitle.toLowerCase() ||
            newEvent.reportsToRoleTitle.toLowerCase().includes(r.title.toLowerCase())
        );
        if (mgrRole) {
          reportsTo = mgrRole.id;
        }
      }

      const timelineEvent = {
        eventId: `e${String(newEvents.length + 1).padStart(3, '0')}`,
        timestamp: newEvent.timestamp || new Date().toISOString().split('T')[0],
        type: newEvent.eventType || 'ROLE_CREATED',
        roleId: role.id,
        occupantId: person ? person.id : null,
        reportsToRoleId: reportsTo,
        description:
          newEvent.description ||
          `${newEvent.eventType || 'HR Event'} recorded for ${role.title}.`,
      };

      newEvents.push(timelineEvent);

      return {
        ...prevDataset,
        roles: newRoles,
        people: newPeople,
        departments: newDepartments,
        timelineEvents: newEvents,
      };
    });

    if (newEvent.timestamp) {
      setCurrentDate(newEvent.timestamp);
    }
  }, []);

  // 9. Parse and ingest CSV content
  const ingestCsvString = useCallback((csvText) => {
    const result = parseHrisCsv(csvText);
    if (result.success && result.events?.length > 0) {
      result.events.forEach((ev) => addHrEvent(ev));
    }
    return result;
  }, [addHrEvent]);

  // 10. AI Extractor helper
  const extractFromUnstructuredMemo = useCallback(async ({ textPayload, mediaBase64, mediaMimeType, apiKey, model }) => {
    return await extractHrEventWithAi({ textPayload, mediaBase64, mediaMimeType, apiKey, model });
  }, []);

  // 11. Factory Reset to Default Initial Dataset
  const resetToDefaultDataset = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setDataset(initialMockEventsData);
    const firstDate = (initialMockEventsData?.timelineEvents || [])
      .map((e) => e.timestamp).sort()[0] || '2024-01-01';
    setCurrentDate(firstDate);
    setSelectedNodeId('r1');
    setSelectedDepartment('ALL');
  }, []);

  // 12. Timeline Step Navigation
  // Guard: if currentDate somehow isn't in the list, clamp to 0
  const currentDateIndex = Math.max(0, availableDates.indexOf(currentDate));
  const goToNextDate = useCallback(() => {
    if (currentDateIndex < availableDates.length - 1) {
      setCurrentDate(availableDates[currentDateIndex + 1]);
    }
  }, [currentDateIndex, availableDates]);

  const goToPrevDate = useCallback(() => {
    if (currentDateIndex > 0) {
      setCurrentDate(availableDates[currentDateIndex - 1]);
    }
  }, [currentDateIndex, availableDates]);

  return {
    // State
    dataset,
    currentDate,
    availableDates,
    currentDateIndex,
    selectedNodeId,
    selectedNode,
    highlightedNodeId,
    highlightedPersonId,
    searchQuery,
    selectedDepartment,
    departmentsList,

    // Computed Graph & Org Model
    orgState,
    layoutedNodes: layoutedData.nodes,
    layoutedEdges: layoutedData.edges,
    displayedNodes,
    activeCount: orgState.activeCount,
    totalRolesCount: orgState.totalRolesCount,
    flaggedCount: orgState.flaggedCount,
    changesInPeriod: orgState.changesInPeriod,
    historyByRole: orgState.historyByRole,
    historyByPerson: orgState.historyByPerson,

    // Actions & Setters
    setCurrentDate,
    setSelectedNodeId,
    setSearchQuery,
    setSelectedDepartment,
    setDataset,
    goToNextDate,
    goToPrevDate,
    triggerConnectionHighlight,
    addHrEvent,
    ingestCsvString,
    extractFromUnstructuredMemo,
    resetToDefaultDataset,
  };
}
