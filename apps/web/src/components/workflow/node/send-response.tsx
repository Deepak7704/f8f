import { Handle, type NodeProps, Position } from "@xyflow/react";
import { Send, X } from "lucide-react";
import { useState } from "react";
import { SendResponseDialog } from "@/components/form/send-response/dialog";

interface SendResponseNodeData {
  subject?: string;
  credentialId?: string;
  onUpdate?: (nodeId: string, newData: any) => void;
  onDelete?: (nodeId: string) => void;
}

export function SendResponseNode({ data, id }: NodeProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const nodeData = data as SendResponseNodeData;

  const handleSave = (formData: SendResponseNodeData) => {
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
        className="relative cursor-pointer rounded-md border-2 border-border bg-background px-4 py-2 shadow-md hover:border-accent"
        onClick={() => setIsDialogOpen(true)}
      >
        <button
          onClick={handleDelete}
          className="absolute top-1 right-1 rounded-full p-1 transition-colors hover:bg-destructive hover:text-destructive-foreground"
          title="Delete node"
        >
          <X className="h-3 w-3" />
        </button>
        <div className="flex items-center">
          <Send className="mr-2 h-4 w-4" />
          <div className="ml-2">
            <div className="font-bold text-foreground text-lg">
              Send Response
            </div>
            <div className="text-muted-foreground text-sm">
              {nodeData.subject
                ? `Subject: ${nodeData.subject}`
                : "Configure response"}
            </div>
          </div>
        </div>

        <Handle
          type="target"
          position={Position.Top}
          className="h-3 w-3 bg-blue-500"
        />
      </div>

      <SendResponseDialog
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        initialData={nodeData}
        onSave={handleSave}
      />
    </>
  );
}
