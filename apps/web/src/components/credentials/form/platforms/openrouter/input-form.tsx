import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCredentialFormStore } from "@/store/credentials";

export function OpenRouterCredentialForm() {
  const { formData, updateFormField } = useCredentialFormStore();

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="apiKey">API Key</Label>
        <Input
          id="apiKey"
          type="password"
          placeholder="Enter your OpenRouter API key"
          value={formData.apiKey || ""}
          onChange={(e) => updateFormField("apiKey", e.target.value)}
          required
        />
        <p className="mt-1 text-muted-foreground text-sm">
          Get your API key from{" "}
          <a
            href="https://openrouter.ai/keys"
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            OpenRouter
          </a>
        </p>
      </div>
    </div>
  );
}
