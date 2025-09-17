import type { Node } from "typescript";
import type { Edge } from "./edge";

export type Graph = {
  nodes: Node[];
  edges: Edge[];
};
