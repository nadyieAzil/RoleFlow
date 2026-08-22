import React, { useMemo, useCallback } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MarkerType,
  BackgroundVariant,
  useReactFlow,
  ReactFlowProvider,
} from '@xyflow/react';
import CustomRoleNode from './CustomRoleNode';

const nodeTypes = {
  roleNode: CustomRoleNode,
};

function FlowCanvas({
  nodes = [],
  edges = [],
  selectedNodeId,
  highlightedNodeId,
  highlightedPersonId,
  onSelectNode,
}) {
  const { zoomIn, zoomOut, fitView } = useReactFlow();

  // Transform domain nodes into XYFlow nodes
  const flowNodes = useMemo(() => {
    return nodes.map((node) => {
      const isSelected = node.id === selectedNodeId;
      const isHighlighted =
        node.id === highlightedNodeId ||
        (highlightedPersonId && node.occupant?.id === highlightedPersonId);

      return {
        id: node.id,
        type: 'roleNode',
        position: node.position || { x: 0, y: 0 },
        selected: isSelected,
        data: {
          ...node,
          isSelected,
          isHighlighted,
          onClick: onSelectNode,
        },
      };
    });
  }, [nodes, selectedNodeId, highlightedNodeId, highlightedPersonId, onSelectNode]);

  // Transform domain edges into clean orthogonal step connectors
  const flowEdges = useMemo(() => {
    return edges.map((edge) => {
      const isConnectedToSelected =
        edge.source === selectedNodeId || edge.target === selectedNodeId;

      return {
        id: edge.id,
        source: edge.source,
        target: edge.target,
        type: 'smoothstep',
        animated: isConnectedToSelected,
        style: {
          stroke: isConnectedToSelected ? '#0284c7' : '#38bdf8',
          strokeWidth: isConnectedToSelected ? 2.5 : 1.8,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          width: 10,
          height: 10,
          color: isConnectedToSelected ? '#0284c7' : '#38bdf8',
        },
      };
    });
  }, [edges, selectedNodeId]);

  const onNodeClick = useCallback(
    (_, node) => {
      if (onSelectNode) {
        onSelectNode(node.id);
      }
    },
    [onSelectNode]
  );

  return (
    <div className="canvas-viewport">
      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        nodeTypes={nodeTypes}
        onNodeClick={onNodeClick}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.2}
        maxZoom={1.8}
        attributionPosition="bottom-left"
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={18}
          size={1.2}
          color="#e2e8f0"
        />
        <Controls
          showInteractive={false}
          style={{
            bottom: 16,
            left: 16,
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 2px 8px rgba(15, 23, 42, 0.06)',
            overflow: 'hidden',
          }}
        />
      </ReactFlow>
    </div>
  );
}

export default function OrgGraphView(props) {
  return (
    <ReactFlowProvider>
      <FlowCanvas {...props} />
    </ReactFlowProvider>
  );
}
