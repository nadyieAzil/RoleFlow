import dagre from 'dagre';

/**
 * Computes a compact multi-column stacked branch layout for the organization chart.
 * Arranges subordinates under each department head into 2 vertical columns (left and right)
 * directly below the department director to overcome horizontal stretching.
 */
export function getLayoutedElements(nodes = [], edges = []) {
  if (!nodes || nodes.length === 0) return { nodes: [], edges: [] };

  const nodeWidth = 240;
  const nodeHeight = 95;
  const colGap = 16;      // Gap between left & right columns under same department
  const rowGap = 14;      // Gap between vertically stacked cards
  const deptGap = 50;     // Gap between adjacent department branches
  const rankSep = 75;     // Vertical distance between hierarchy levels

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const childrenMap = new Map();
  const parentMap = new Map();

  nodes.forEach((n) => {
    childrenMap.set(n.id, []);
  });

  edges.forEach((e) => {
    if (childrenMap.has(e.source)) {
      childrenMap.get(e.source).push(e.target);
    }
    parentMap.set(e.target, e.source);
  });

  // Find root nodes (no parent or parent not in current active nodes)
  const rootNodes = nodes.filter((n) => !n.reportsToRoleId || !nodeMap.has(n.reportsToRoleId));
  const mainRoot = rootNodes[0] || nodes[0];

  // Identify Level 1 (e.g. VP / COO)
  const level1Children = childrenMap.get(mainRoot.id) || [];
  
  let level1Node = null;
  let departmentHeads = [];

  if (level1Children.length === 1) {
    level1Node = nodeMap.get(level1Children[0]);
    departmentHeads = (childrenMap.get(level1Node.id) || []).map((id) => nodeMap.get(id)).filter(Boolean);
  } else if (level1Children.length > 1) {
    departmentHeads = level1Children.map((id) => nodeMap.get(id)).filter(Boolean);
  }

  // Fallback to Dagre if structure doesn't match standard multi-level branch
  if (departmentHeads.length === 0) {
    return fallbackDagreLayout(nodes, edges, nodeWidth, nodeHeight);
  }

  const positions = new Map();
  let currentX = 40;

  // Level 0 Y: 40
  const yRoot = 40;
  // Level 1 Y (VP):
  const yLevel1 = level1Node ? yRoot + nodeHeight + rankSep : yRoot;
  // Level 2 Y (Department Heads):
  const yDeptHeads = level1Node ? yLevel1 + nodeHeight + rankSep : yRoot + nodeHeight + rankSep;

  const deptBranchBounds = [];

  // Layout each Department Branch with 2-column stacked subordinates
  departmentHeads.forEach((deptHead) => {
    const subordinates = (childrenMap.get(deptHead.id) || []).map((id) => nodeMap.get(id)).filter(Boolean);
    const count = subordinates.length;

    let branchWidth = nodeWidth;
    let numCols = 1;

    if (count > 1) {
      numCols = 2;
      branchWidth = 2 * nodeWidth + colGap;
    } else {
      branchWidth = nodeWidth;
      numCols = 1;
    }

    const branchCenterX = currentX + branchWidth / 2;

    // Position Department Head (centered horizontally above its stacked columns)
    positions.set(deptHead.id, {
      x: branchCenterX - nodeWidth / 2,
      y: yDeptHeads,
    });

    // Position Subordinates in compact 2-column vertical stacks
    if (numCols === 2) {
      const leftColX = branchCenterX - nodeWidth - colGap / 2;
      const rightColX = branchCenterX + colGap / 2;
      const startSubY = yDeptHeads + nodeHeight + rankSep;

      subordinates.forEach((sub, idx) => {
        const isLeft = idx % 2 === 0;
        const rowIndex = Math.floor(idx / 2);
        const subX = isLeft ? leftColX : rightColX;
        const subY = startSubY + rowIndex * (nodeHeight + rowGap);

        positions.set(sub.id, {
          x: subX,
          y: subY,
        });
      });
    } else if (numCols === 1 && count === 1) {
      const startSubY = yDeptHeads + nodeHeight + rankSep;
      positions.set(subordinates[0].id, {
        x: branchCenterX - nodeWidth / 2,
        y: startSubY,
      });
    }

    deptBranchBounds.push({
      deptHead,
      startX: currentX,
      width: branchWidth,
      centerX: branchCenterX,
    });

    currentX += branchWidth + deptGap;
  });

  // Position Top Levels (CEO and VP) centered across all department branches
  const totalTreeCenterX =
    (deptBranchBounds[0].centerX + deptBranchBounds[deptBranchBounds.length - 1].centerX) / 2;

  // Level 0: CEO / Root
  positions.set(mainRoot.id, {
    x: totalTreeCenterX - nodeWidth / 2,
    y: yRoot,
  });

  // Level 1: VP / COO (if present)
  if (level1Node) {
    positions.set(level1Node.id, {
      x: totalTreeCenterX - nodeWidth / 2,
      y: yLevel1,
    });
  }

  // Handle any remaining unpositioned nodes (e.g. disconnected or dynamically created roles)
  const unpositionedNodes = nodes.filter((n) => !positions.has(n.id));
  if (unpositionedNodes.length > 0) {
    let unplacedX = 40;
    const maxY = Math.max(...Array.from(positions.values()).map((p) => p.y)) + nodeHeight + rankSep;
    unpositionedNodes.forEach((n) => {
      positions.set(n.id, {
        x: unplacedX,
        y: maxY,
      });
      unplacedX += nodeWidth + 30;
    });
  }

  const layoutedNodes = nodes.map((node) => {
    const pos = positions.get(node.id) || { x: 0, y: 0 };
    return {
      ...node,
      position: pos,
    };
  });

  return { nodes: layoutedNodes, edges };
}

/**
 * Fallback standard Dagre layout
 */
function fallbackDagreLayout(nodes, edges, nodeWidth, nodeHeight) {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));

  dagreGraph.setGraph({
    rankdir: 'TB',
    nodesep: 45,
    ranksep: 75,
    marginx: 40,
    marginy: 40,
  });

  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    return {
      ...node,
      position: {
        x: nodeWithPosition.x - nodeWidth / 2,
        y: nodeWithPosition.y - nodeHeight / 2,
      },
    };
  });

  return { nodes: layoutedNodes, edges };
}
