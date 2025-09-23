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

interface MailWatchNodeData {
  watchedEmail?: string;
  credentialId?: string;
}

interface MailWatchDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  initialData: MailWatchNodeData;
  onSave: (data: MailWatchNodeData) => void;
}

export function MailWatchDialog({
  isOpen,
  onOpenChange,
  initialData,
  onSave,
}: MailWatchDialogProps) {
  // Only render when dialog is open to prevent unnecessary API calls
  if (!isOpen) return null;

  const { data: credentials } = useCredentialsQuery();

  const gmailCredentials =
    credentials?.filter((c: Credential) => c.platform === "gmail") || [];

  const form = useForm({
    defaultValues: {
      watchedEmail: initialData.watchedEmail || "",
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
          <DialogTitle>Configure Mail Watch</DialogTitle>
          <DialogDescription>
            Set up the email address to watch and select Gmail credentials.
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
            name="watchedEmail"
            validators={{
              onChange: ({ value }) =>
                !value ? "Watched email is required" : undefined,
            }}
            children={(field) => (
              <div className="space-y-2">
                <Label htmlFor={field.name}>Watched Email Address</Label>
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
                  </SelectContent>
                </Select>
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
