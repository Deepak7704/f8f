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
  setNodes: (nodes: Node[]) => void;
  setEdges: (edges: Edge[]) => void;
  addNode: (type: string) => void;
}

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  nodes: [],
  edges: [],
  setNodes: (nodes) => set({ nodes }),
  setEdges: (edges) => set({ edges }),
  addNode: (type) => {
    const { nodes } = get();
    const nodeTypes = {
      pixelNode: "pixelNode",
      inputPixelNode: "inputPixelNode",
      outputPixelNode: "outputPixelNode",
      processPixelNode: "processPixelNode",
    };

    const newNode: Node = {
      id: `${type}-${Date.now()}`,
      type: nodeTypes[type as keyof typeof nodeTypes] || "pixelNode",
      position: { x: Math.random() * 400 + 100, y: Math.random() * 300 + 100 },
      data: { label: `${type.toUpperCase()}` },
      draggable: true,
      selectable: true,
    };
    set({ nodes: [...nodes, newNode] });
  },
}));
