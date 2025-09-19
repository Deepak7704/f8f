import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface SidebarProps {
  onAddNode: (type: string) => void;
  handleSave: () => void;
  handleExecute: () => void;
  updateWorkflowMutation: () => { isPending: boolean };
  createExecutionMutation: () => { isPending: boolean };
  className?: string;
}

const nodeOptions = [
  { type: "email", label: "Email" },
  { type: "telegram", label: "Telegram" },
  { type: "webhook", label: "Webhook" },
  { type: "workflow", label: "Workflow" },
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
  const [workflowName, setWorkflowName] = useState("");

  const handleSaveClick = () => {
    setIsDialogOpen(true);
  };

  const handleDialogSave = () => {
    console.log("Saving workflow:", workflowName);
    handleSave();
    setIsDialogOpen(false);
    setWorkflowName("");
  };

  return (
    <div
      className={cn(
        "w-64 bg-background border-r border-border dark:bg-background dark:border-border p-4 flex flex-col gap-2",
        className
      )}
    >
      <h2 className="text-lg font-semibold mb-4 text-foreground dark:text-foreground">
        Workflow Actions
      </h2>
      <Button
        onClick={handleExecute}
        disabled={createExecutionMutation().isPending}
        variant="default"
        className="w-full justify-start"
      >
        {createExecutionMutation().isPending
          ? "Executing..."
          : "Execute Workflow"}
      </Button>
      <Button
        onClick={handleSaveClick}
        disabled={updateWorkflowMutation().isPending}
        variant="default"
        className="w-full justify-start"
      >
        {updateWorkflowMutation().isPending ? "Saving..." : "Save Workflow"}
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
            <DialogTitle>Save Workflow</DialogTitle>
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
