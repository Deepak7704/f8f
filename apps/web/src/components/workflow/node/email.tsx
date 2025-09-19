import { Handle, Position, type NodeProps } from "@xyflow/react";
import { useState } from "react";
import { EmailDialog } from "@/components/form/email/dialogs/dialog";
import { Mail, X } from "lucide-react";
import { useWorkflowStore } from "@/store";

interface EmailNodeData {
  to?: string;
  subject?: string;
  body?: string;
  from?: string;
  cc?: string[];
  bcc?: string[];
  attachments?: string[];
  selectedFields?: string[];
  onUpdate?: (nodeId: string, newData: any) => void;
  onDelete?: (nodeId: string) => void;
  workflowParameters?: Record<string, any>;
}

export function EmailNode({ data, id }: NodeProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const nodeData = data as EmailNodeData;
  const { webhookParameters, nodeOutputs } = useWorkflowStore();

  const handleSave = (formData: EmailNodeData) => {
    // Update node data via callback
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
          <Mail className="w-4 h-4 mr-2" />
          <div className="ml-2">
            <div className="text-lg font-bold text-foreground">Email</div>
            <div className="text-muted-foreground text-sm">
              {nodeData.to ? `To: ${nodeData.to}` : "Configure email"}
            </div>
          </div>
        </div>

        <Handle
          type="target"
          position={Position.Top}
          className="w-3 h-3 bg-blue-500"
        />
        <Handle
          type="source"
          position={Position.Bottom}
          className="w-3 h-3 bg-blue-500"
        />
      </div>

      <EmailDialog
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        initialData={nodeData}
        onSave={handleSave}
        availableParameters={{
          // Workflow parameters
          ...Object.entries(nodeData.workflowParameters || {}).reduce(
            (acc, [key, value]) => {
              acc[key] = { type: typeof value, value };
              return acc;
            },
            {} as Record<string, any>,
          ),
          // Full webhook params
          ...webhookParameters.queryParameters,
          ...webhookParameters.bodyParameters,
          // Simple webhook params
          ...Object.entries(webhookParameters.queryParameters).reduce(
            (acc, [key, param]) => {
              const simple = key.split(".").pop()!;
              if (!acc[simple]) acc[simple] = param;
              return acc;
            },
            {} as Record<string, any>,
          ),
          ...Object.entries(webhookParameters.bodyParameters).reduce(
            (acc, [key, param]) => {
              const simple = key.split(".").pop()!;
              if (!acc[simple]) acc[simple] = param;
              return acc;
            },
            {} as Record<string, any>,
          ),
          // Node outputs
          ...Object.fromEntries(
            Object.entries(nodeOutputs).map(([nodeId, outputs]) => [
              nodeId,
              Object.keys(outputs).join(", "),
            ]),
          ),
        }}
      />
    </>
  );
}
