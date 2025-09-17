import {
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  type Connection,
  type EdgeChange,
  type NodeChange,
  ReactFlow,
  ConnectionLineType,
  Background,
  Controls,
  MiniMap,
} from "@xyflow/react";
import { useCallback } from "react";
import {
  InputPixelNode,
  OutputPixelNode,
  PixelNode,
  ProcessPixelNode,
} from "./node/custom";
import { useWorkflowStore } from "@/store";
import { useTheme } from "@/components/theme-provider";

export function Editor() {
  const { nodes, edges, setNodes, setEdges } = useWorkflowStore();
  const { resolvedTheme } = useTheme();

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => setNodes(applyNodeChanges(changes, nodes)),
    [nodes, setNodes]
  );
  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => setEdges(applyEdgeChanges(changes, edges)),
    [edges, setEdges]
  );
  const onConnect = useCallback(
    (params: Connection) => setEdges(addEdge(params, edges)),
    [edges, setEdges]
  );

  const nodeTypes = {
    pixelNode: PixelNode,
    inputPixelNode: InputPixelNode,
    outputPixelNode: OutputPixelNode,
    processPixelNode: ProcessPixelNode,
  };

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      colorMode={resolvedTheme as "light" | "dark"}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onConnect={onConnect}
      nodeTypes={nodeTypes}
      connectionLineType={ConnectionLineType.Straight}
      fitView
      className="bg-background border-2 rounded-xl"
      defaultEdgeOptions={{
        type: "smoothstep",
        style: { stroke: "#6b7280", strokeWidth: 1 },
      }}
    >
      <Background />
      <Controls />
      <MiniMap />
    </ReactFlow>
  );
}
