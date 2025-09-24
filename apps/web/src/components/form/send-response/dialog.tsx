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
import type { Credential } from "@/hooks/mutation/credentials";
import { useCredentialsQuery } from "@/hooks/query/credentials";

interface SendResponseNodeData {
  subject?: string;
  email?: string;
  appPassword?: string;
}

interface SendResponseDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  initialData: SendResponseNodeData;
  onSave: (data: SendResponseNodeData) => void;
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
      email: initialData.email || "",
      appPassword: initialData.appPassword || "",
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
            name="email"
            validators={{
              onChange: ({ value }) =>
                !value ? "Email is required" : undefined,
            }}
            children={(field) => (
              <div className="space-y-2">
                <Label htmlFor={field.name}>Email Address</Label>
                <Input
                  id={field.name}
                  name={field.name}
                  type="email"
                  placeholder="example@gmail.com"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                />
                {field.state.meta.errors.length > 0 && (
                  <p className="text-red-500 text-sm">
                    {field.state.meta.errors[0]}
                  </p>
                )}
              </div>
            )}
          />

          <form.Field
            name="appPassword"
            validators={{
              onChange: ({ value }) =>
                !value ? "App password is required" : undefined,
            }}
            children={(field) => (
              <div className="space-y-2">
                <Label htmlFor={field.name}>App Password</Label>
                <Input
                  id={field.name}
                  name={field.name}
                  type="password"
                  placeholder="Enter Gmail app password"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                />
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
