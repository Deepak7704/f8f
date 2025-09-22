import { Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CredentialInputForm } from "./input-form";

interface CredentialDialogProps {
  children?: React.ReactNode;
}

export function CredentialDialog({ children }: CredentialDialogProps) {
  const [open, setOpen] = useState(false);

  const handleSuccess = () => {
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Credential
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add Credential</DialogTitle>
          <DialogDescription>
            Add credentials for different platforms to use in your workflows.
          </DialogDescription>
        </DialogHeader>
        <CredentialInputForm onSuccess={handleSuccess} />
      </DialogContent>
    </Dialog>
  );
}
