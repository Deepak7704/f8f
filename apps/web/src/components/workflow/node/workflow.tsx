import { Handle, type NodeProps, Position } from "@xyflow/react";
import { Workflow, X } from "lucide-react";
import { useState } from "react";
import { WorkflowDialog } from "@/components/form/workflow/dialogs/dialog";
import { useWorkflowStore } from "@/store";

interface WorkflowNodeData {
  title?: string;
  enabled?: boolean;
  description?: string;
  tags?: string[];
  parameters?: Record<string, any>;
  onUpdate?: (nodeId: string, newData: any) => void;
  onDelete?: (nodeId: string) => void;
  availableFields?: string[];
}

export function WorkflowNode({ data, id }: NodeProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const nodeData = data as WorkflowNodeData;
  const { setWorkflowParameters } = useWorkflowStore();

  const handleSave = (formData: WorkflowNodeData) => {
    if (nodeData.onUpdate) {
      nodeData.onUpdate(id, { ...nodeData, ...formData });
    }
    if (formData.parameters) {
      setWorkflowParameters(formData.parameters);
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
          <Workflow className="mr-2 h-4 w-4" />
          <div className="ml-2">
            <div className="font-bold text-foreground text-lg">Workflow</div>
            <div className="text-muted-foreground text-sm">
              {nodeData.title
                ? `Title: ${nodeData.title}`
                : "Configure workflow"}
            </div>
          </div>
        </div>

        <Handle
          type="source"
          position={Position.Bottom}
          className="h-3 w-3 bg-purple-500"
        />
      </div>

      <WorkflowDialog
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        initialData={nodeData}
        onSave={handleSave}
      />
    </>
  );
}
