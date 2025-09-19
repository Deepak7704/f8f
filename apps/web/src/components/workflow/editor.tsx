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
import { useCreateWebhookMutation } from "@/hooks/mutation/webhooks";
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
  const createWebhookMutation = useCreateWebhookMutation();
  const createExecutionMutation = useCreateExecutionMutation();
  const [showWebhookModal, setShowWebhookModal] = useState(false);
  const [webhookUrls, setWebhookUrls] = useState<
    Array<{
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

    const workflowNode = nodes.find((node) => node.type === "workflow");
    const workflowTitle =
      workflowNode?.data?.title || workflow?.title || "Untitled Workflow";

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

            // Collect webhook information
            const webhookNodes = nodes.filter(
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

          // Update the URL to include the new workflow ID
          window.history.replaceState(
            null,
            "",
            `/workflows/${createdWorkflow.id}`,
          );

          // Create webhooks for webhook nodes
          const webhookNodes = nodes.filter((node) => node.type === "webhook");
          if (webhookNodes.length > 0) {
            try {
              const webhookPromises = webhookNodes.map((node) => {
                return new Promise((resolve, reject) => {
                  createWebhookMutation.mutate(
                    {
                      title: `${createdWorkflow.title} - ${node.data.path}`,
                      workflowId: createdWorkflow.id,
                      method: node.data.method || "POST",
                      path: node.data.path,
                      header: node.data.headers || {},
                      secret: node.data.secret || "",
                    },
                    {
                      onSuccess: (webhook) => resolve(webhook),
                      onError: (error) => reject(error),
                    },
                  );
                });
              });

              const webhookResults = await Promise.all(webhookPromises);
              console.log("Created webhooks:", webhookResults);

              // Show webhook URLs
              const webhookInfo = webhookNodes.map((node, index) => ({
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
                url: (webhookResults[index] as any)?.url,
              }));
              setWebhookUrls(webhookInfo);
              setShowWebhookModal(true);
            } catch (error) {
              console.error("Failed to create webhooks:", error);
              toast.error("Workflow saved but failed to create webhooks");
            }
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

  const nodeTypes = useMemo(
    () => ({
      email: (props: any) => (
        <EmailNode
          {...props}
          data={{
            ...props.data,
            onUpdate: updateNodeData,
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
              const baseUrl =
                process.env.REACT_APP_API_URL || "http://localhost:3000";
              const webhookUrl = `${baseUrl}/api/webhook/execute/webhook-${webhook.nodeId}`;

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
                <strong>Next Steps:</strong>
              </p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>
                  Go to the Webhooks section to create actual webhook endpoints
                </li>
                <li>Use the configuration above when creating your webhooks</li>
                <li>
                  Once created, you'll get the actual URLs to trigger your
                  workflow
                </li>
              </ul>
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
