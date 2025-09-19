import { Handle, Position, type NodeProps } from "@xyflow/react";
import { useState } from "react";
import { WebhookDialog } from "@/components/form/webhook/dialogs/dialog";
import { Webhook, X } from "lucide-react";
import { useWorkflowStore } from "@/store";

interface WebhookNodeData {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  path?: string;
  headers?: Record<string, string>;
  secret?: string;
  selectedFields?: string[];
  url?: string;
  queryParameters?: Record<string, { type: string; description?: string }>;
  bodyParameters?: Record<string, { type: string; description?: string }>;
  onUpdate?: (nodeId: string, newData: any) => void;
  onDelete?: (nodeId: string) => void;
}

export function WebhookNode({ data, id }: NodeProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const nodeData = data as WebhookNodeData;

  const handleSave = (formData: WebhookNodeData) => {
    if (nodeData.onUpdate) {
      nodeData.onUpdate(id, { ...nodeData, ...formData });
    }
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (nodeData.onDelete) {
      nodeData.onDelete(id);
    }
  };

  return (
    <>
      <div
        className="px-4 py-2 shadow-md rounded-md bg-background border-2 border-border cursor-pointer hover:border-accent relative"
        onClick={() => setIsDialogOpen(true)}
      >
        <button
          onClick={handleDelete}
          className="absolute top-1 right-1 p-1 rounded-full hover:bg-destructive hover:text-destructive-foreground transition-colors"
          title="Delete node"
        >
          <X className="w-3 h-3" />
        </button>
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
        webhookUrl={nodeData.url}
      />
    </>
  );
}
