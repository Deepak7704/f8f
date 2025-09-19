import { create } from "zustand";
import type { Node, Edge } from "@xyflow/react";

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
  setNodes: (nodes: Node[]) => void;
  setEdges: (edges: Edge[]) => void;
  addNode: (type: string) => void;
  updateNodeData: (nodeId: string, newData: Record<string, any>) => void;
  setWorkflowParameters: (params: Record<string, any>) => void;
}

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  nodes: [],
  edges: [],
  workflowParameters: {},
  setNodes: (nodes) => set({ nodes }),
  setEdges: (edges) => set({ edges }),
  setWorkflowParameters: (params) => set({ workflowParameters: params }),
  addNode: (type) => {
    const { nodes } = get();
    const newNode: Node = {
      id: `${type}-${Date.now()}`,
      type,
      position: { x: Math.random() * 400 + 100, y: Math.random() * 300 + 100 },
      data: {},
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
