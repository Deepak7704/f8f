import type { Edge, Node } from "@xyflow/react";

import type { Edge as EdgeType, Node as NodeType } from "@repo/types/workflow/graph";
import { create } from "zustand";

interface AppState {
  isLoading: boolean;
  setLoading: (loading: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  isLoading: false,
  setLoading: (loading) => set({ isLoading: loading }),
}));

interface WorkflowState {
  nodes: NodeType[];
  edges: EdgeType[];
  workflowParameters: Record<string, any>;
  webhookParameters: {
    queryParameters: Record<string, { type: string; description?: string }>;
    bodyParameters: Record<string, { type: string; description?: string }>;
  };
  nodeOutputs: Record<string, Record<string, any>>;
  workflowName: string;
  setNodes: (nodes: NodeType[]) => void;
  setEdges: (edges: EdgeType[]) => void;
  addNode: (type: NodeType['type']) => void;
  updateNodeData: (nodeId: string, newData: Record<string, any>) => void;
  setWorkflowParameters: (params: Record<string, any>) => void;
  setWebhookParameters: (params: {
    queryParameters: Record<string, { type: string; description?: string }>;
    bodyParameters: Record<string, { type: string; description?: string }>;
  }) => void;
  setNodeOutputs: (outputs: Record<string, Record<string, any>>) => void;
  setWorkflowName: (name: string) => void;
  validateEdge: (edge: EdgeType) => string | null;
  addEdge: (edge: EdgeType) => void;
}

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  nodes: [],
  edges: [],
  workflowParameters: {},
  webhookParameters: {
    queryParameters: {},
    bodyParameters: {},
  },
  nodeOutputs: {},
  workflowName: "",
  setNodes: (nodes) => set({ nodes }),
  setEdges: (edges) => set({ edges }),
  setWorkflowParameters: (params) => set({ workflowParameters: params }),
  setWebhookParameters: (params) => set({ webhookParameters: params }),
  setNodeOutputs: (outputs) => set({ nodeOutputs: outputs }),
  setWorkflowName: (name) => set({ workflowName: name }),
  validateEdge: (edge) => {
    const { nodes } = get();
    const sourceNode = nodes.find((node) => node.id === edge.source);
    const targetNode = nodes.find((node) => node.id === edge.target);

    if (!sourceNode || !targetNode) {
      return "Source or target node not found.";
    }

    // Example validation: Prevent connecting a node to itself
    if (sourceNode.id === targetNode.id) {
      return "Cannot connect a node to itself.";
    }

    // Add more complex validation logic here based on node types
    if (sourceNode.type === "workflow" && targetNode.type !== "agent") {
      return "Workflow nodes can only connect to agent nodes.";
    }

    return null; // Edge is valid
  },
  addEdge: (edge) => {
    const { edges, validateEdge, setEdges } = get();
    const validationError = validateEdge(edge);

    if (validationError) {
      console.error("Edge validation error:", validationError);
      // You might want to display this error to the user in a more friendly way
      alert(validationError);
      return;
    }

    setEdges([...edges, edge]);
  },
  addNode: (type: any) => {
    const { nodes } = get();

    // Prevent adding multiple workflow nodes
    if (type === "workflow" && nodes.some((node) => node.type === "workflow")) {
      return; // Don't add if workflow node already exists
    }

    const defaultData = type === "workflow" ? { title: "My Workflow" } : {};
    const newNode: Node = {
      id: `${type}-${Date.now()}`,
      type,
      position: { x: Math.random() * 400 + 100, y: Math.random() * 300 + 100 },
      data: defaultData,
      draggable: true,
      selectable: true,
    };
    set({ nodes: [...nodes, newNode] });
  },
  updateNodeData: (nodeId, newData) => {
    const { nodes } = get();
    const updatedNodes = nodes.map((node) =>
      node.id === nodeId
        ? { ...node, data: { ...node.data, ...newData } }
        : node,
    );
    set({ nodes: updatedNodes });
  },
}));
