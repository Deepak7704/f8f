import { Workflow } from "@repo/database";

export class GraphRunner {
  static async getSortedNodes(
    workflowId: string,
  ): Promise<{ id: string; type: string; data: Record<string, any> }[]> {
    // Fetch workflow with embedded nodes and connections
    const workflow = await Workflow.findById(workflowId);

    if (!workflow) {
      throw new Error("Workflow not found");
    }

    const nodes = Object.entries(workflow.nodes || {}).map(
      ([id, node]: [string, any]) => ({ id, ...node }),
    );
    const connections = Object.entries(workflow.connections || {}).map(
      ([id, conn]: [string, any]) => ({ id, ...conn }),
    );

    // Build adjacency list: nodeId -> list of target nodeIds
    const adjList: Map<string, string[]> = new Map();
    // Indegree map: nodeId -> number of incoming connections
    const indegree: Map<string, number> = new Map();

    // Initialize indegree for all nodes
    nodes.forEach((node) => {
      adjList.set(node.id, []);
      indegree.set(node.id, 0);
    });

    // Build graph
    connections.forEach((conn) => {
      if (adjList.has(conn.source)) {
        adjList.get(conn.source)!.push(conn.target);
      }
      if (indegree.has(conn.target)) {
        indegree.set(conn.target, indegree.get(conn.target)! + 1);
      }
    });

    // Kahn's algorithm (BFS for topological sort)
    const queue: string[] = [];
    const sorted: any[] = [];

    // Start with nodes having indegree 0
    indegree.forEach((deg, nodeId) => {
      if (deg === 0) {
        queue.push(nodeId);
      }
    });

    while (queue.length > 0) {
      const nodeId = queue.shift()!;
      const node = nodes.find((n) => n.id === nodeId);
      if (node) {
        sorted.push(node);
      }

      // Reduce indegree of neighbors
      const neighbors = adjList.get(nodeId) || [];
      neighbors.forEach((neighborId) => {
        indegree.set(neighborId, indegree.get(neighborId)! - 1);
        if (indegree.get(neighborId) === 0) {
          queue.push(neighborId);
        }
      });
    }

    // Check for cycles: if not all nodes are sorted
    if (sorted.length !== nodes.length) {
      throw new Error("Cycle detected in workflow graph");
    }

    return sorted;
  }
}
