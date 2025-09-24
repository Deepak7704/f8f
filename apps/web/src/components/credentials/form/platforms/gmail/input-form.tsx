import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCredentialFormStore } from "@/store/credentials";

export function GmailCredentialForm() {
  const { formData, updateFormField } = useCredentialFormStore();

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="email">Email Address</Label>
        <Input
          id="email"
          type="email"
          placeholder="example@gmail.com"
          value={formData.email || ""}
          onChange={(e) => updateFormField("email", e.target.value)}
        />
      </div>
      <div>
        <Label htmlFor="appPassword">App Password</Label>
        <Input
          id="appPassword"
          type="password"
          placeholder="Enter Gmail app password"
          value={formData.appPassword || ""}
          onChange={(e) => updateFormField("appPassword", e.target.value)}
        />
        <p className="mt-1 text-muted-foreground text-sm">
          Generate an app password from your Google Account settings.
        </p>
      </div>
    </div>
  );
}
