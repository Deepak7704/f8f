import { useForm } from "@tanstack/react-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Credential } from "@/hooks/query/credentials";
import { useCredentialsQuery } from "@/hooks/query/credentials";

interface SendResponseNodeData {
  subject?: string;
  credentialId?: string;
}

interface SendResponseDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  initialData: SendResponseNodeData;
  onSave: (data: SendResponseNodeData) => void;
}

interface SendResponseNodeData {
  subject?: string;
  credentialId?: string;
}

export function SendResponseDialog({
  isOpen,
  onOpenChange,
  initialData,
  onSave,
}: SendResponseDialogProps) {
  // Only render when dialog is open to prevent unnecessary API calls
  if (!isOpen) return null;

  const { data: credentials } = useCredentialsQuery();

  const gmailCredentials =
    credentials?.filter((c: Credential) => c.platform === "gmail") || [];

  const form = useForm({
    defaultValues: {
      subject: initialData.subject || "Re: {subject}",
      credentialId: initialData.credentialId || "",
    },
    onSubmit: async ({ value }) => {
      onSave(value);
      onOpenChange(false);
    },
  });

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Configure Send Response</DialogTitle>
          <DialogDescription>
            Set up the reply subject and Gmail credentials for sending automated
            responses.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            form.handleSubmit();
          }}
          className="space-y-4"
        >
          <form.Field
            name="subject"
            validators={{
              onChange: ({ value }) =>
                !value ? "Subject is required" : undefined,
            }}
            children={(field) => (
              <div className="space-y-2">
                <Label htmlFor={field.name}>Reply Subject</Label>
                <Input
                  id={field.name}
                  name={field.name}
                  placeholder="Re: {subject}"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                />
                <p className="text-muted-foreground text-sm">
                  Use {"{subject}"} to reference the original subject
                </p>
                {field.state.meta.errors.length > 0 && (
                  <p className="text-red-500 text-sm">
                    {field.state.meta.errors[0]}
                  </p>
                )}
              </div>
            )}
          />

          <form.Field
            name="credentialId"
            validators={{
              onChange: ({ value }) =>
                !value ? "Gmail credential is required" : undefined,
            }}
            children={(field) => (
              <div className="space-y-2">
                <Label htmlFor={field.name}>Gmail Credentials</Label>
                <Select
                  value={field.state.value}
                  onValueChange={(value) => field.handleChange(value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Gmail credentials" />
                  </SelectTrigger>
                  <SelectContent>
                    {gmailCredentials.map((cred: Credential) => (
                      <SelectItem key={cred._id} value={cred._id}>
                        {cred.title}
                      </SelectItem>
                    ))}
                    {gmailCredentials.length === 0 && (
                      <SelectItem value="no-credentials" disabled>
                        No Gmail credentials available
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
                {gmailCredentials.length === 0 && (
                  <p className="mt-2 text-muted-foreground text-sm">
                    No Gmail credentials available. Please add one in the
                    Credentials page.
                  </p>
                )}
                {field.state.meta.errors.length > 0 && (
                  <p className="text-red-500 text-sm">
                    {field.state.meta.errors[0]}
                  </p>
                )}
              </div>
            )}
          />

          <DialogFooter>
            <Button type="submit" disabled={form.state.isSubmitting}>
              {form.state.isSubmitting ? "Saving..." : "Save Configuration"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
