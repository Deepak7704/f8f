import { Handle, type NodeProps, Position } from "@xyflow/react";
import { Mail, X } from "lucide-react";
import { useState } from "react";
import { GmailReceivingDialog } from "@/components/form/mail-watch/dialog";

interface GmailReceivingNodeData {
  watchedEmail?: string;
  credentialId?: string;
  onUpdate?: (nodeId: string, newData: any) => void;
  onDelete?: (nodeId: string) => void;
}

export function GmailReceivingNode({ data, id }: NodeProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const nodeData = data as GmailReceivingNodeData;

  const handleSave = (formData: GmailReceivingNodeData) => {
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
          <Mail className="mr-2 h-4 w-4" />
          <div className="ml-2">
            <div className="font-bold text-foreground text-lg">
              Gmail Receiving
            </div>
            <div className="text-muted-foreground text-sm">
              {nodeData.watchedEmail
                ? `Watching: ${nodeData.watchedEmail}`
                : "Configure Gmail"}
            </div>
          </div>
        </div>

        <Handle
          type="target"
          position={Position.Top}
          className="h-3 w-3 bg-blue-500"
        />
        <Handle
          type="source"
          position={Position.Bottom}
          className="h-3 w-3 bg-blue-500"
        />
      </div>

      <GmailReceivingDialog
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        initialData={nodeData}
        onSave={handleSave}
      />
    </>
  );
}
