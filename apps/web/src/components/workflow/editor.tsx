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
import { EmailNode } from "./node/email";
import { TelegramNode } from "./node/telegram";
import { WebhookNode } from "./node/webhook";
import { WorkflowNode } from "./node/workflow";
import { Sidebar } from "./sidebar";
import { useWorkflowStore } from "@/store";
import { useTheme } from "@/components/theme-provider";
import { useWorkflowQuery } from "@/hooks/query/workflows";
import { useUpdateWorkflowMutation } from "@/hooks/mutation/workflows";
import { useCreateExecutionMutation } from "@/hooks/mutation/executions";
import { toast } from "sonner";

interface EditorProps {
  workflowId?: string;
}

export function Editor({ workflowId }: EditorProps) {
  const {
    nodes,
    edges,
    workflowParameters,
    setNodes,
    setEdges,
    updateNodeData,
    addNode,
    setWorkflowParameters,
  } = useWorkflowStore();
  const { resolvedTheme } = useTheme();
  const { data: workflow, isLoading } = useWorkflowQuery(workflowId ?? "");
  const updateWorkflowMutation = useUpdateWorkflowMutation();
  const createExecutionMutation = useCreateExecutionMutation();

  useEffect(() => {
    if (workflow && workflow.workflowNodes && workflow.workflowConnections) {
      const nodesArray: Node[] = workflow.workflowNodes.map((node) => ({
        id: node.id,
        type: node.type,
        position: node.position,
        data: node.data,
      }));
      const edgesArray: Edge[] = workflow.workflowConnections.map((conn) => ({
        id: conn.id,
        source: conn.sourceId,
        target: conn.targetId,
        sourceHandle: conn.sourceHandle,
        targetHandle: conn.targetHandle,
      }));
      setNodes(nodesArray);
      setEdges(edgesArray);

      // Set workflow parameters from the workflow node
      const workflowNode = workflow.workflowNodes.find(
        (node) => node.type === "workflow",
      );
      if (workflowNode && workflowNode.data.parameters) {
        setWorkflowParameters(workflowNode.data.parameters);
      }
    }
  }, [workflow, setNodes, setEdges, setWorkflowParameters]);

  const handleSave = () => {
    // Validation
    const errors: string[] = [];

    // Check nodes have required data
    nodes.forEach((node) => {
      if (node.type === "email") {
        if (!node.data.to || !node.data.subject || !node.data.body) {
          errors.push(
            `Email node "${node.id}" is missing required fields (to, subject, body).`,
          );
        }
      } else if (node.type === "telegram") {
        if (!node.data.chatId || !node.data.message) {
          errors.push(
            `Telegram node "${node.id}" is missing required fields (chatId, message).`,
          );
        }
      } else if (node.type === "webhook") {
        if (!node.data.path) {
          errors.push(
            `Webhook node "${node.id}" is missing required field (path).`,
          );
        }
      }
    });

    // Check at least one connection
    if (edges.length === 0) {
      errors.push("Workflow must have at least one connection between nodes.");
    }

    if (errors.length > 0) {
      toast.error("Validation failed", {
        description: errors.join(" "),
      });
      return;
    }

    // Save
    const nodesObj = Object.fromEntries(
      nodes.map((node) => [
        node.id,
        {
          type: node.type,
          position: node.position,
          data: node.data,
        },
      ]),
    );
    const connectionsObj = Object.fromEntries(
      edges.map((edge) => [
        edge.id,
        {
          source: edge.source,
          target: edge.target,
          sourceHandle: edge.sourceHandle,
          targetHandle: edge.targetHandle,
        },
      ]),
    );

    updateWorkflowMutation.mutate(
      {
        id: workflowId ?? "",
        data: {
          title: workflow?.title || "",
          nodes: nodesObj,
          connections: connectionsObj,
        },
      },
      {
        onSuccess: () => {
          toast.success("Workflow saved successfully");
        },
        onError: () => {
          toast.error("Failed to save workflow");
        },
      },
    );
  };

  const handleExecute = () => {
    if (!workflowId) {
      toast.error("Workflow must be saved first");
      return;
    }

    createExecutionMutation.mutate(
      {
        workflowId,
        inputPayload: {}, // Empty for manual execution
      },
      {
        onSuccess: (execution) => {
          toast.success("Workflow execution started", {
            description: `Execution ID: ${execution.id}`,
          });
        },
        onError: () => {
          toast.error("Failed to start workflow execution");
        },
      },
    );
  };

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => setNodes(applyNodeChanges(changes, nodes)),
    [nodes, setNodes],
  );
  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => setEdges(applyEdgeChanges(changes, edges)),
    [edges, setEdges],
  );
  const onConnect = useCallback(
    (params: Connection) => setEdges(addEdge(params, edges)),
    [edges, setEdges],
  );

  const nodeTypes = {
    email: (props: any) => (
      <EmailNode
        {...props}
        data={{ ...props.data, onUpdate: updateNodeData, workflowParameters }}
      />
    ),
    telegram: (props: any) => (
      <TelegramNode
        {...props}
        data={{ ...props.data, onUpdate: updateNodeData, workflowParameters }}
      />
    ),
    webhook: (props: any) => (
      <WebhookNode
        {...props}
        data={{ ...props.data, onUpdate: updateNodeData, availableFields: [] }}
      />
    ),
    workflow: (props: any) => (
      <WorkflowNode
        {...props}
        data={{ ...props.data, onUpdate: updateNodeData, availableFields: [] }}
      />
    ),
    pixelNode: PixelNode,
    inputPixelNode: InputPixelNode,
    outputPixelNode: OutputPixelNode,
    processPixelNode: ProcessPixelNode,
  };

  return (
    <div className="h-full flex">
      <Sidebar
        onAddNode={(type) => addNode(type)}
        handleSave={handleSave}
        handleExecute={handleExecute}
        updateWorkflowMutation={() => ({
          isPending: updateWorkflowMutation.isPending,
        })}
        createExecutionMutation={() => ({
          isPending: createExecutionMutation.isPending,
        })}
      />
      <div className="flex-1 flex flex-col">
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
          className="flex-1 rounded-xl border-2 bg-background"
          defaultEdgeOptions={{
            type: "smoothstep",
            style: { stroke: "#6b7280", strokeWidth: 1 },
          }}
        >
          <Background />
          <Controls position="bottom-left" />
          <MiniMap position="bottom-right" />
        </ReactFlow>
      </div>
    </div>
  );
}
