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
import { useCallback, useEffect, useMemo } from "react";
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
import {
  useUpdateWorkflowMutation,
  useCreateWorkflowMutation,
} from "@/hooks/mutation/workflows";

import { useCreateExecutionMutation } from "@/hooks/mutation/executions";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Copy, Check } from "lucide-react";
import { useState } from "react";

interface EditorProps {
  workflowId?: string;
}

export function Editor({ workflowId }: EditorProps) {
  const {
    nodes,
    edges,
    workflowParameters,
    webhookParameters,
    nodeOutputs,
    setNodes,
    setEdges,
    updateNodeData,
    addNode,
    setWorkflowParameters,
    setWebhookParameters,
    setNodeOutputs,
  } = useWorkflowStore();
  const { resolvedTheme } = useTheme();
  const { data: workflow, isLoading } = useWorkflowQuery(workflowId ?? "");
  const updateWorkflowMutation = useUpdateWorkflowMutation();
  const createWorkflowMutation = useCreateWorkflowMutation();

  const createExecutionMutation = useCreateExecutionMutation();
  const [showWebhookModal, setShowWebhookModal] = useState(false);
  const [webhookUrls, setWebhookUrls] = useState<
    Array<{
      url: any;
      path: string;
      method: string;
      nodeId: string;
      queryParameters: Record<string, { type: string; description?: string }>;
      bodyParameters: Record<string, { type: string; description?: string }>;
    }>
  >([]);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  // Update webhook parameters when nodes change
  useEffect(() => {
    const webhookNodeParams: Record<
      string,
      { type: string; description?: string }
    > = {};

    nodes.forEach((node) => {
      if (node.type === "webhook") {
        // Add query parameters under node ID
        if (node.data.queryParameters) {
          Object.entries(
            node.data.queryParameters as Record<
              string,
              { type: string; description?: string }
            >,
          ).forEach(([key, param]) => {
            webhookNodeParams[`${node.id}.query.${key}`] = param;
          });
        }
        // Add body parameters under node ID
        if (node.data.bodyParameters) {
          Object.entries(
            node.data.bodyParameters as Record<
              string,
              { type: string; description?: string }
            >,
          ).forEach(([key, param]) => {
            webhookNodeParams[`${node.id}.body.${key}`] = param;
          });
        }
      }
    });

    setWebhookParameters({
      queryParameters: webhookNodeParams,
      bodyParameters: {}, // Keep empty for now, we handle everything in queryParameters
    });

    // Update node outputs
    const outputs: Record<string, Record<string, any>> = {};
    nodes.forEach((node) => {
      if (node.type === "webhook") {
        outputs[node.id] = {
          query: "Object containing query parameters",
          body: "Object containing body parameters",
          webhook: "Complete webhook data",
        };
      } else if (node.type === "email") {
        outputs[node.id] = {
          sent: "Boolean indicating if email was sent successfully",
        };
      } else if (node.type === "telegram") {
        outputs[node.id] = {
          sent: "Boolean indicating if message was sent successfully",
        };
      }
    });
    setNodeOutputs(outputs);
  }, [nodes, setWebhookParameters, setNodeOutputs]);

  useEffect(() => {
    if (workflow && workflow.workflowNodes && workflow.workflowConnections) {
      let nodesArray: Node[] = workflow.workflowNodes.map((node) => ({
        id: node.id,
        type: node.type,
        position: node.position,
        data: node.data,
        draggable: true,
        selectable: true,
      }));

      // Handle workflow nodes - ensure exactly one exists
      const workflowNodes = workflow.workflowNodes.filter(
        (node) => node.type === "workflow",
      );

      if (workflowNodes.length === 0) {
        // Add a workflow node with the workflow title
        const newWorkflowNode: Node = {
          id: `workflow-${Date.now()}`,
          type: "workflow",
          position: { x: 100, y: 100 },
          data: { title: workflow.title },
          draggable: true,
          selectable: true,
        };
        nodesArray.push(newWorkflowNode);
      } else {
        // Use the first workflow node and update its title
        const workflowNode = workflowNodes[0];
        const updatedNode = {
          ...workflowNode,
          data: { ...workflowNode.data, title: workflow.title },
        };
        const index = nodesArray.findIndex((n) => n.id === workflowNode.id);
        nodesArray[index] = updatedNode;

        // Remove any extra workflow nodes
        workflowNodes.slice(1).forEach((extraNode) => {
          const extraIndex = nodesArray.findIndex((n) => n.id === extraNode.id);
          if (extraIndex !== -1) {
            nodesArray.splice(extraIndex, 1);
          }
        });
      }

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
      const currentWorkflowNode = nodesArray.find((n) => n.type === "workflow");
      if (currentWorkflowNode && currentWorkflowNode.data.parameters) {
        setWorkflowParameters(currentWorkflowNode.data.parameters);
      }
    }
  }, [workflow, setNodes, setEdges, setWorkflowParameters]);

  useEffect(() => {
    if (!workflowId) {
      setNodes([]);
      setEdges([]);
      setWorkflowParameters({});
      setWebhookParameters({
        queryParameters: {},
        bodyParameters: {},
      });
      setNodeOutputs({});
    }
  }, [
    workflowId,
    setNodes,
    setEdges,
    setWorkflowParameters,
    setWebhookParameters,
    setNodeOutputs,
  ]);

  const handleSave = () => {
    // Validation
    const errors: string[] = [];
    let nodesToValidate = nodes;

    // Check nodes have required data
    nodesToValidate.forEach((node) => {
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

    // Check for workflow node - allow saving without one for simple webhook workflows
    const workflowNodes = nodesToValidate.filter(
      (node) => node.type === "workflow",
    );
    const hasWebhook = nodesToValidate.some((node) => node.type === "webhook");

    if (workflowNodes.length > 1) {
      errors.push("Workflow can only have one workflow node.");
    } else if (workflowNodes.length === 0 && !hasWebhook) {
      // Only require workflow node if there are no webhooks
      errors.push(
        "Workflow must have a workflow node to define its properties.",
      );
    }
    // If no workflow node but has webhook, create a default one
    if (workflowNodes.length === 0 && hasWebhook && !workflowId) {
      const defaultWorkflowNode: Node = {
        id: `workflow-${Date.now()}`,
        type: "workflow",
        position: { x: 50, y: 50 },
        data: { title: "Webhook Workflow" },
        draggable: true,
        selectable: true,
      };
      nodesToValidate = [...nodes, defaultWorkflowNode];
    }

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

    // Save - ensure only one workflow node
    let nodesToSave = nodesToValidate;
    if (workflowNodes.length > 1) {
      // Keep only the first workflow node
      nodesToSave = nodesToValidate.filter(
        (node) => node.type !== "workflow" || node.id === workflowNodes[0].id,
      );
    }

    const nodesObj = Object.fromEntries(
      nodesToSave.map((node) => [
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

    const workflowNode = nodesToSave.find((node) => node.type === "workflow");
    const workflowTitle =
      (workflowNode?.data?.title as string) || "Untitled Workflow";

    const saveData = {
      title: workflowTitle,
      nodes: nodesObj,
      connections: connectionsObj,
    };

    if (workflowId) {
      updateWorkflowMutation.mutate(
        {
          id: workflowId,
          data: saveData,
        },
        {
          onSuccess: () => {
            toast.success("Workflow saved successfully");

            // Update the nodes state to reflect any changes made during save
            setNodes(nodesToSave);

            // Collect webhook information
            const webhookNodes = nodesToSave.filter(
              (node) => node.type === "webhook",
            );

            if (webhookNodes.length > 0) {
              const webhookInfo = webhookNodes.map((node) => ({
                path: node.data.path as string,
                method: (node.data.method as string) || "POST",
                nodeId: node.id,
                queryParameters:
                  (node.data.queryParameters as Record<
                    string,
                    { type: string; description?: string }
                  >) || {},
                bodyParameters:
                  (node.data.bodyParameters as Record<
                    string,
                    { type: string; description?: string }
                  >) || {},
                url: node.data.url as string,
              }));
              setWebhookUrls(webhookInfo);
              setShowWebhookModal(true);
            }
          },
          onError: () => {
            toast.error("Failed to save workflow");
          },
        },
      );
    } else {
      createWorkflowMutation.mutate(saveData, {
        onSuccess: async (createdWorkflow) => {
          toast.success("Workflow saved successfully");

          // Update the nodes state to reflect any changes made during save
          setNodes(nodesToSave);

          // Update the URL to include the new workflow ID
          window.history.replaceState(
            null,
            "",
            `/workflows/${createdWorkflow.id}`,
          );

          // Show webhook URLs for webhook nodes
          const webhookNodes = nodesToSave.filter(
            (node) => node.type === "webhook",
          );
          if (webhookNodes.length > 0) {
            const webhookInfo = webhookNodes.map((node) => ({
              path: node.data.path as string,
              method: (node.data.method as string) || "POST",
              nodeId: node.id,
              queryParameters:
                (node.data.queryParameters as Record<
                  string,
                  { type: string; description?: string }
                >) || {},
              bodyParameters:
                (node.data.bodyParameters as Record<
                  string,
                  { type: string; description?: string }
                >) || {},
              url:
                node.data.url ||
                `${process.env.REACT_APP_API_URL || "http://localhost:3000"}/api/webhook/execute/${createdWorkflow.id}${node.data.path}`,
            }));
            setWebhookUrls(webhookInfo);
            setShowWebhookModal(true);
          }
        },
        onError: () => {
          toast.error("Failed to save workflow");
        },
      });
    }
  };

  const handleExecute = () => {
    if (!workflowId) {
      toast.error("Workflow must be saved first");
      return;
    }

    createExecutionMutation.mutate(
      {
        workflowId,
        inputPayload: { body: workflowParameters }, // Pass workflow parameters for manual execution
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

  const handleDeleteNode = useCallback(
    (nodeId: string) => {
      setNodes(nodes.filter((node) => node.id !== nodeId));
      setEdges(
        edges.filter(
          (edge) => edge.source !== nodeId && edge.target !== nodeId,
        ),
      );
    },
    [nodes, edges, setNodes, setEdges],
  );

  const nodeTypes = useMemo(
    () => ({
      email: (props: any) => (
        <EmailNode
          {...props}
          data={{
            ...props.data,
            onUpdate: updateNodeData,
            onDelete: handleDeleteNode,
            workflowParameters,
            webhookParameters,
          }}
        />
      ),
      telegram: (props: any) => (
        <TelegramNode
          {...props}
          data={{
            ...props.data,
            onUpdate: updateNodeData,
            onDelete: handleDeleteNode,
            workflowParameters,
            webhookParameters,
          }}
        />
      ),
      webhook: (props: any) => (
        <WebhookNode
          {...props}
          data={{
            ...props.data,
            onUpdate: updateNodeData,
            onDelete: handleDeleteNode,
            availableFields: [],
          }}
        />
      ),
      workflow: (props: any) => (
        <WorkflowNode
          {...props}
          data={{
            ...props.data,
            onUpdate: updateNodeData,
            onDelete: handleDeleteNode,
            availableFields: [],
          }}
        />
      ),
      pixelNode: PixelNode,
      inputPixelNode: InputPixelNode,
      outputPixelNode: OutputPixelNode,
      processPixelNode: ProcessPixelNode,
    }),
    [updateNodeData, workflowParameters, webhookParameters],
  );

  return (
    <div className="h-full flex gap-2">
      <Sidebar
        onAddNode={(type) => addNode(type)}
        handleSave={handleSave}
        handleExecute={handleExecute}
        updateWorkflowMutation={() => ({
          isPending:
            updateWorkflowMutation.isPending ||
            createWorkflowMutation.isPending,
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

      {/* Webhook URL Modal */}
      <Dialog open={showWebhookModal} onOpenChange={setShowWebhookModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Webhook URLs Generated</DialogTitle>
            <DialogDescription>
              Your workflow has been saved successfully. To trigger it with
              webhooks, create webhook endpoints using the configuration below:
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {webhookUrls.map((webhook, index) => {
              const webhookUrl = webhook.url;

              return (
                <div key={index} className="space-y-2">
                  <div className="flex items-center gap-2 p-3 bg-muted rounded-md">
                    <div className="flex-1">
                      <div className="text-sm font-medium">
                        {webhook.method} {webhook.path}
                      </div>
                      <code className="text-xs break-all text-muted-foreground">
                        {webhookUrl}
                      </code>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        navigator.clipboard.writeText(webhookUrl);
                        setCopiedUrl(webhookUrl);
                        setTimeout(() => setCopiedUrl(null), 2000);
                      }}
                    >
                      {copiedUrl === webhookUrl ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>

                  {(Object.keys(webhook.queryParameters).length > 0 ||
                    Object.keys(webhook.bodyParameters).length > 0) && (
                    <div className="text-xs text-muted-foreground ml-3 space-y-2">
                      {Object.keys(webhook.queryParameters).length > 0 && (
                        <div>
                          <strong>Query parameters:</strong>
                          <ul className="list-disc list-inside mt-1">
                            {Object.entries(webhook.queryParameters).map(
                              ([key, param]) => (
                                <li key={key}>
                                  {key} ({param.type})
                                  {param.description &&
                                    `: ${param.description}`}
                                </li>
                              ),
                            )}
                          </ul>
                        </div>
                      )}
                      {Object.keys(webhook.bodyParameters).length > 0 && (
                        <div>
                          <strong>Body parameters:</strong>
                          <ul className="list-disc list-inside mt-1">
                            {Object.entries(webhook.bodyParameters).map(
                              ([key, param]) => (
                                <li key={key}>
                                  {key} ({param.type})
                                  {param.description &&
                                    `: ${param.description}`}
                                </li>
                              ),
                            )}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            <div className="text-sm text-muted-foreground">
              <p>
                <strong>Webhook URLs:</strong> These URLs can be used directly
                to trigger your workflow.
              </p>
            </div>
          </div>

          <div className="flex justify-end">
            <Button onClick={() => setShowWebhookModal(false)}>Got it</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
