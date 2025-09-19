import { Handle, Position, type NodeProps } from "@xyflow/react";
import { useState } from "react";
import { WebhookDialog } from "@/components/form/webhook/dialogs/dialog";
import { Webhook } from "lucide-react";
import { useWorkflowStore } from "@/store";

interface WebhookNodeData {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  path?: string;
  headers?: Record<string, string>;
  secret?: string;
  selectedFields?: string[];
  queryParameters?: Record<string, { type: string; description?: string }>;
  bodyParameters?: Record<string, { type: string; description?: string }>;
  onUpdate?: (nodeId: string, newData: any) => void;
}

export function WebhookNode({ data, id }: NodeProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const nodeData = data as WebhookNodeData;

  const handleSave = (formData: WebhookNodeData) => {
    if (nodeData.onUpdate) {
      nodeData.onUpdate(id, { ...nodeData, ...formData });
    }
  };

  return (
    <>
      <div
        className="px-4 py-2 shadow-md rounded-md bg-background border-2 border-border cursor-pointer hover:border-accent"
        onClick={() => setIsDialogOpen(true)}
      >
        <div className="flex items-center">
          <Webhook className="w-4 h-4 mr-2" />
          <div className="ml-2">
            <div className="text-lg font-bold text-foreground">Webhook</div>
            <div className="text-muted-foreground text-sm">
              {nodeData.path ? `Path: ${nodeData.path}` : "Configure webhook"}
            </div>
          </div>
        </div>

        <Handle
          type="source"
          position={Position.Bottom}
          className="w-3 h-3 bg-green-500"
        />
      </div>

      <WebhookDialog
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        initialData={nodeData}
        onSave={handleSave}
      />
    </>
  );
}
