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

interface AgentNodeData {
  prompt?: string;
  credentialId?: string;
}

interface AgentDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  initialData: AgentNodeData;
  onSave: (data: AgentNodeData) => void;
}

const defaultPrompt = `Generate a professional response to this email:

Subject: {subject}
From: {from}
Body: {body}

Please provide a helpful and concise reply.`;

export function AgentDialog({
  isOpen,
  onOpenChange,
  initialData,
  onSave,
}: AgentDialogProps) {
  // Only render when dialog is open to prevent unnecessary API calls
  if (!isOpen) return null;

  const { data: credentials } = useCredentialsQuery();

  const openaiCredentials =
    credentials?.filter((c: Credential) => c.platform === "openrouter") || [];

  const form = useForm({
    defaultValues: {
      prompt: initialData.prompt || defaultPrompt,
      credentialId: initialData.credentialId || "",
    },
    onSubmit: async ({ value }) => {
      onSave(value);
      onOpenChange(false);
    },
  });

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Configure AI Agent</DialogTitle>
          <DialogDescription>
            Set up the prompt and OpenRouter credentials for automated response
            generation.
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
            name="credentialId"
            validators={{
              onChange: ({ value }) =>
                !value ? "OpenAI credential is required" : undefined,
            }}
            children={(field) => (
              <div className="space-y-2">
                <Label htmlFor={field.name}>OpenRouter Credentials</Label>
                <Select
                  value={field.state.value}
                  onValueChange={(value) => field.handleChange(value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select OpenRouter credentials" />
                  </SelectTrigger>
                  <SelectContent>
                    {openaiCredentials.map((cred: Credential) => (
                      <SelectItem key={cred._id} value={cred._id}>
                        {cred.title}
                      </SelectItem>
                    ))}
                    {openaiCredentials.length === 0 && (
                      <SelectItem value="no-credentials" disabled>
                        No OpenRouter credentials available
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
                {openaiCredentials.length === 0 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => (window.location.href = "/credentials")}
                    className="mt-2 w-full"
                  >
                    Add OpenRouter Credential
                  </Button>
                )}
                {field.state.meta.errors.length > 0 && (
                  <p className="text-red-500 text-sm">
                    {field.state.meta.errors[0]}
                  </p>
                )}
              </div>
            )}
          />

          <form.Field
            name="prompt"
            validators={{
              onChange: ({ value }) =>
                !value ? "Prompt is required" : undefined,
            }}
            children={(field) => (
              <div className="space-y-2">
                <Label htmlFor={field.name}>AI Prompt</Label>
                <textarea
                  id={field.name}
                  name={field.name}
                  placeholder="Enter the prompt for AI response generation..."
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                    field.handleChange(e.target.value)
                  }
                  rows={8}
                  className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                />
                <p className="text-muted-foreground text-sm">
                  Use placeholders: {"{subject}"}, {"{body}"}, {"{from}"},{" "}
                  {"{to}"}
                </p>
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
