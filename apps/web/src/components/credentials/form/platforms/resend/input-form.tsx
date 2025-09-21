import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCredentialFormStore } from "@/store/credentials";

export function ResendCredentialForm() {
  const { formData, updateFormField } = useCredentialFormStore();

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="apiKey">API Key</Label>
        <Input
          id="apiKey"
          type="password"
          placeholder="Enter your Resend API key"
          value={formData.apiKey || ""}
          onChange={(e) => updateFormField("apiKey", e.target.value)}
          required
        />
        <p className="text-sm text-muted-foreground mt-1">
          Get your API key from the Resend dashboard at{" "}
          <a
            href="https://resend.com/api-keys"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-600 hover:underline"
          >
            resend.com/api-keys
          </a>
        </p>
      </div>
    </div>
  );
}
