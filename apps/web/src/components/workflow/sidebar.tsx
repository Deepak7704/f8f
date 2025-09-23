import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useWorkflowStore } from "@/store";

interface SidebarProps {
  onAddNode: (type: string) => void;
  handleSave: () => void;
  handleExecute: () => void;
  updateWorkflowMutation: () => { isPending: boolean };
  createExecutionMutation: () => { isPending: boolean };
  className?: string;
}

const nodeOptions = [
  { type: "webhook", label: "Webhook" },
  { type: "workflow", label: "Workflow" },
  { type: "email", label: "Email" },
  { type: "telegram", label: "Telegram" },
  { type: "agent", label: "AI Agent" },
  { type: "mail-watch", label: "Mail Watch" },
  { type: "send-response", label: "Send Response" },
  { type: "email-checker", label: "Email Checker" },
  // { type: "pixelNode", label: "Pixel Node" },
  // { type: "inputPixelNode", label: "Input Pixel Node" },
  // { type: "outputPixelNode", label: "Output Pixel Node" },
  // { type: "processPixelNode", label: "Process Pixel Node" },
];

export function Sidebar({
  onAddNode,
  handleSave,
  handleExecute,
  updateWorkflowMutation,
  createExecutionMutation,
  className,
}: SidebarProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { workflowName, setWorkflowName, nodes, updateNodeData } =
    useWorkflowStore();

  const handleSaveClick = () => {
    setIsDialogOpen(true);
  };

  const handleDialogSave = () => {
    console.log("Saving workflow:", workflowName);
    // Set the workflow name in the global store
    if (workflowName.trim()) {
      setWorkflowName(workflowName.trim());
    }
    handleSave();
    setIsDialogOpen(false);
    setWorkflowName("");
  };

  return (
    <div
      className={cn(
        "flex w-64 flex-col gap-2 border border-border bg-background p-4 dark:border-border dark:bg-background",
        className,
      )}
    >
      <h2 className="mb-4 font-semibold text-foreground text-lg dark:text-foreground">
        Workflow Actions
      </h2>
      <Button
        onClick={handleExecute}
        disabled={createExecutionMutation().isPending}
        variant="default"
        className="w-full justify-start"
      >
        {createExecutionMutation().isPending ? "Executing..." : "Execute Flow"}
      </Button>
      <Button
        onClick={handleSaveClick}
        disabled={updateWorkflowMutation().isPending}
        variant="default"
        className="w-full justify-start"
      >
        {updateWorkflowMutation().isPending ? "Saving..." : "Save Flow"}
      </Button>
      <hr />
      {nodeOptions.map((option) => (
        <Button
          key={option.type}
          variant="outline"
          className="w-full justify-start"
          onClick={() => onAddNode(option.type)}
        >
          {option.label}
        </Button>
      ))}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Save Flow</DialogTitle>
            <DialogDescription>
              Enter a name for your workflow.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <Input
              placeholder="Workflow name"
              value={workflowName}
              onChange={(e) => setWorkflowName(e.target.value)}
            />
          </div>
          <Button onClick={handleDialogSave} className="w-full">
            Save
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
