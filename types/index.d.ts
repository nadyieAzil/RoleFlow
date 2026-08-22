/**
 * RoleFlow Data Types & Interfaces
 */

export type EventType =
  | 'INITIAL_STATE'
  | 'ROLE_CREATED'
  | 'ROLE_REDESIGNATION'
  | 'ROLE_SPLIT'
  | 'DEPARTMENT_TRANSFER'
  | 'PERSON_PROMOTION'
  | 'REPORTING_LINE_CHANGED'
  | 'EMPLOYEE_JOINED'
  | 'EMPLOYEE_DEPARTED'
  | 'EMPLOYEE_LEFT'
  | 'ROLE_VACATED'
  | 'ROLE_REMOVED'
  | 'ROLE_RETIRED';

export interface Department {
  id: string;
  name: string;
}

export interface Role {
  id: string;
  title: string;
  department?: string;
  departmentId?: string;
}

export interface Person {
  id: string;
  name: string;
  initials?: string;
  avatar?: string;
}

export interface TimelineEvent {
  eventId: string;
  timestamp: string; // YYYY-MM-DD
  type: EventType;
  roleId: string;
  occupantId?: string | null;
  reportsToRoleId?: string | null;
  description?: string;
  isConflict?: boolean;
  conflictReason?: string;
}

export interface Dataset {
  company?: {
    name: string;
    industry?: string;
    parentCompany?: string;
    headquarters?: string;
  };
  departments: Department[];
  roles: Role[];
  people: Person[];
  timelineEvents: TimelineEvent[];
}

export interface OccupantProfile {
  id: string;
  name: string;
  initials: string;
  avatar?: string | null;
}

export interface OrgNode {
  id: string;
  title: string;
  department: string;
  occupant: OccupantProfile | null;
  reportsToRoleId?: string | null;
  flagged: boolean;
  flagReason?: string | null;
  lastUpdated?: string;
  lastEventType?: EventType;
  position?: {
    x: number;
    y: number;
  };
  isSearchMatch?: boolean;
  isDeptMatch?: boolean;
}

export interface OrgEdge {
  id: string;
  source: string;
  target: string;
}

export interface OrgState {
  targetDate: string;
  nodes: OrgNode[];
  edges: OrgEdge[];
  activeCount: number;
  totalRolesCount: number;
  flaggedCount: number;
  changesInPeriod: number;
  historyByRole: Record<string, TimelineEvent[]>;
  historyByPerson: Record<string, TimelineEvent[]>;
}

export interface OpenRouterExtractParams {
  textPayload: string;
  apiKey?: string;
  model?: string;
}

export interface ParsedCsvSummary {
  totalRows: number;
  flaggedCount: number;
  events: Array<{
    eventId: string;
    timestamp: string;
    type: string;
    roleTitle: string;
    department: string;
    employeeName: string;
    reportsToManager: string | null;
    flagged: boolean;
    flagReason: string | null;
  }>;
}
