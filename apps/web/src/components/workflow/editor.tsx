import {
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  Background,
  type Connection,
  ConnectionLineType,
  Controls,
  type Edge,
  type EdgeChange,
  MiniMap,
  type Node,
  type NodeChange,
  ReactFlow,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useCallback, useEffect } from "react";
import {
  InputPixelNode,
  OutputPixelNode,
  PixelNode,
  ProcessPixelNode,
} from "./node/custom";
import { useWorkflowStore } from "@/store";
import { useTheme } from "@/components/theme-provider";
import { useWorkflowQuery } from "@/hooks/query/workflows";
import { useUpdateWorkflowMutation } from "@/hooks/mutation/workflows";

interface EditorProps {
  workflowId: string;
}

export function Editor({ workflowId }: EditorProps) {
  const { nodes, edges, setNodes, setEdges } = useWorkflowStore();
  const { resolvedTheme } = useTheme();
  const { data: workflow, isLoading } = useWorkflowQuery(workflowId);
  const updateWorkflowMutation = useUpdateWorkflowMutation();

  useEffect(() => {
    if (workflow && workflow.nodes && workflow.connections) {
      const nodesArray: Node[] = Object.entries(workflow.nodes).map(
        ([id, nodeData]: [string, any]) => ({
          id,
          ...nodeData,
        })
      );
      const edgesArray: Edge[] = Object.entries(workflow.connections).map(
        ([id, edgeData]: [string, any]) => ({
          id,
          ...edgeData,
        })
      );
      setNodes(nodesArray);
      setEdges(edgesArray);
    }
  }, [workflow, setNodes, setEdges]);

  // Auto-save workflow
  useEffect(() => {
    if (workflow && nodes.length > 0) {
      const nodesObj = Object.fromEntries(
        nodes.map((node) => [
          node.id,
          {
            type: node.type,
            position: node.position,
            data: node.data,
          },
        ])
      );
      const connectionsObj = Object.fromEntries(
        edges.map((edge) => [
          edge.id,
          {
            source: edge.source,
            target: edge.target,
          },
        ])
      );

      updateWorkflowMutation.mutate({
        id: workflowId,
        data: {
          nodes: nodesObj,
          connections: connectionsObj,
        },
      });
    }
  }, [nodes, edges, workflowId, workflow, updateWorkflowMutation]);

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
      fitView={nodes.length > 0}
      nodesDraggable
      nodesConnectable
      elementsSelectable
      className="h-full rounded-xl border-2 bg-background"
      defaultEdgeOptions={{
        type: "smoothstep",
        style: { stroke: "#6b7280", strokeWidth: 1 },
      }}
    >
      <Background />
      <Controls position="bottom-left" />
      <MiniMap position="bottom-right" />
    </ReactFlow>
  );
}
