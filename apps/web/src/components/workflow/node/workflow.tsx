import { Handle, Position, type NodeProps } from "@xyflow/react";
import { useState } from "react";
import { WorkflowDialog } from "@/components/form/workflow/dialogs/dialog";
import { Workflow, X } from "lucide-react";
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
          <Workflow className="w-4 h-4 mr-2" />
          <div className="ml-2">
            <div className="text-lg font-bold text-foreground">Workflow</div>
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
          className="w-3 h-3 bg-purple-500"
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
