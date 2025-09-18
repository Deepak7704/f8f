import type { Node } from "./node";
import type { Edge } from "./edge";

export type { Node } from "./node";
export type { Edge } from "./edge";

export type Graph = {
  nodes: Node[];
  edges: Edge[];
};
