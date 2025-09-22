import type { Edge, Node } from "@xyflow/react";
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
  nodes: Node[];
  edges: Edge[];
  workflowParameters: Record<string, any>;
  webhookParameters: {
    queryParameters: Record<string, { type: string; description?: string }>;
    bodyParameters: Record<string, { type: string; description?: string }>;
  };
  nodeOutputs: Record<string, Record<string, any>>;
  workflowName: string;
  setNodes: (nodes: Node[]) => void;
  setEdges: (edges: Edge[]) => void;
  addNode: (type: string) => void;
  updateNodeData: (nodeId: string, newData: Record<string, any>) => void;
  setWorkflowParameters: (params: Record<string, any>) => void;
  setWebhookParameters: (params: {
    queryParameters: Record<string, { type: string; description?: string }>;
    bodyParameters: Record<string, { type: string; description?: string }>;
  }) => void;
  setNodeOutputs: (outputs: Record<string, Record<string, any>>) => void;
  setWorkflowName: (name: string) => void;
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
  addNode: (type) => {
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
