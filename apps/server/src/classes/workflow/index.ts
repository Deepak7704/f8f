import { GraphRunner } from "../graph";

export class Workflow {
  static async getSortedNodes(workflowId: string) {
    return await GraphRunner.getSortedNodes(workflowId);
  }
}
