import { useState, type SetStateAction } from "react";
import { Button } from "./ui/button";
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
  className?: string;
}

const nodeOptions = [
  { type: "pixelNode", label: "Pixel Node" },
  { type: "inputPixelNode", label: "Input Pixel Node" },
  { type: "outputPixelNode", label: "Output Pixel Node" },
  { type: "processPixelNode", label: "Process Pixel Node" },
];

export function Sidebar({ onAddNode, className }: SidebarProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [workflowName, setWorkflowName] = useState("");

  const handleSave = () => {
    // Placeholder for sending request
    console.log("Saving workflow:", workflowName);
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
        Add Nodes
      </h2>
      <Button
        variant="default"
        className="mb-4 w-full"
        onClick={() => setIsDialogOpen(true)}
      >
        Save Workflow
      </Button>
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
              onChange={(e: { target: { value: SetStateAction<string> } }) =>
                setWorkflowName(e.target.value)
              }
            />
          </div>
          <Button onClick={handleSave} className="w-full">
            Save
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
