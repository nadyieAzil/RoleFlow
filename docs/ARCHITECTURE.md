# RoleFlow Core Architecture & Logic Specifications

This document outlines all underlying business logic, mathematical layout models, event sourcing algorithms, and API contracts for **RoleFlow**. These components are independent of CSS and styling, allowing you to build any frontend on top of them.

---

## 1. Event-Sourcing Reducer (`lib/reducer.js`)

RoleFlow operates as a pure **event-sourcing time-travel engine**. Rather than storing static snapshot states, the dataset contains an immutable ledger of `timelineEvents`.

### Function Signature
```javascript
import { getOrgStateAtDate } from './lib/reducer.js';

const orgState = getOrgStateAtDate(dataset, targetDate);
```

### Parameters
- `dataset`: Object containing `roles`, `people`, `departments`, `timelineEvents`.
- `targetDate`: String formatted as `YYYY-MM-DD` (e.g. `'2024-06-01'`).

### Returns (`OrgState`)
- `nodes`: Array of active roles at `targetDate` with current occupant profile, reporting line, and integrity flags.
- `edges`: Array of parent-child edge connections (`{ id, source, target }`).
- `activeCount`: Total number of filled/occupied positions.
- `totalRolesCount`: Total number of active roles (filled + vacant).
- `flaggedCount`: Total count of data integrity anomalies.
- `changesInPeriod`: Count of delta events occurring within the 6-month window prior to `targetDate`.
- `historyByRole`: Key-value map of role ID -> chronological list of events affecting that role.
- `historyByPerson`: Key-value map of person ID -> chronological career journey of that employee.

### Event Types Handled
1. `INITIAL_STATE`: Baseline organizational structure.
2. `ROLE_CREATED`: Instantiates a new role (can be vacant).
3. `ROLE_REDESIGNATION`: Scope change or title modification for a role.
4. `ROLE_SPLIT`: Strategic division of a role into multiple roles.
5. `DEPARTMENT_TRANSFER`: Relocation of a role/person to a new department.
6. `PERSON_PROMOTION`: Promotion of an employee into a role.
7. `REPORTING_LINE_CHANGED`: Reassignment of manager/supervisor.
8. `EMPLOYEE_JOINED`: Employee onboarding into a role.
9. `EMPLOYEE_DEPARTED` / `EMPLOYEE_LEFT`: Employee vacating a role.
10. `ROLE_RETIRED` / `ROLE_REMOVED`: Decommissioning an active role.

### Automated Integrity Checks
1. **Conflicting Records**: Automatically flags events of the same type for the same role/person within a 14-day window.
2. **Missing Manager Reference**: Automatically flags roles whose `reportsToRoleId` does not exist in the active roles map.
3. **Unresolved Occupant ID**: Flags roles assigned to an `occupantId` not present in `people`.

---

## 2. Hierarchical Graph Layout Engine (`lib/layout.js`)

Uses **Dagre** to calculate 2D coordinates (`x`, `y`) for organization tree nodes.

### Function Signature
```javascript
import { getLayoutedElements } from './lib/layout.js';

const { nodes, edges } = getLayoutedElements(orgNodes, orgEdges, direction = 'TB');
```

### Dimensions & Spacing
- Node width: `280px`
- Node height: `140px`
- `nodesep`: `90px` (horizontal gap between sibling nodes)
- `ranksep`: `120px` (vertical gap between manager and subordinate levels)
- `marginx`: `60px`, `marginy`: `60px`

---

## 3. CSV HRIS Ingestion Parser (`lib/csvParser.js`)

Parses raw CSV text using **PapaParse**, maps column variations, and flags missing managers.

### Function Signature
```javascript
import { parseHrisCsv } from './lib/csvParser.js';

const result = parseHrisCsv(csvString);
```

### Accepted Column Headers
- Employee Name: `employee`, `name`
- Role Title: `title`, `role`
- Manager Reference: `manager`, `reports_to`
- Department: `department`
- Effective Date: `effective_date`, `date`

---

## 4. OpenRouter AI Document Extractor (`lib/openRouterApi.js`)

Extracts single structured event deltas from unstructured emails, appointment letters, promotion memos, or text scans.

### Function Signature
```javascript
import { extractHrEventWithAi } from './lib/openRouterApi.js';

const extractedEvent = await extractHrEventWithAi({
  textPayload: "Effective 2025-03-15, Priya Nair is promoted to...",
  apiKey: "sk-or-v1-...", // Optional if VITE_OPENROUTER_API_KEY is in .env
  model: "google/gemini-2.5-flash" // or "anthropic/claude-3.5-sonnet"
});
```

### Output JSON Schema
```json
{
  "eventType": "PERSON_PROMOTION",
  "timestamp": "2025-03-15",
  "roleTitle": "Lead Product Designer",
  "department": "Setel Pay",
  "employeeName": "Priya Nair",
  "reportsToRoleTitle": "Head of Setel Pay",
  "description": "Priya Nair promoted to Lead Product Designer under Setel Pay."
}
```

---

## 5. Headless Hook Integration (`hooks/useRoleFlow.js`)

For React/Next.js builds, the `useRoleFlow` hook coordinates all the above into a single headless interface:

```jsx
import { useRoleFlow } from './hooks/useRoleFlow';

function MyCustomOrgApp() {
  const {
    currentDate,
    availableDates,
    displayedNodes,
    layoutedEdges,
    selectedNode,
    activeCount,
    totalRolesCount,
    flaggedCount,
    setCurrentDate,
    setSelectedNodeId,
    addHrEvent,
    triggerConnectionHighlight,
  } = useRoleFlow();

  return (
    <div>
      {/* Build any UI you want using these state values and actions */}
    </div>
  );
}
```
