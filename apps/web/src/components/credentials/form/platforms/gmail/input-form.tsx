import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCredentialFormStore } from "@/store/credentials";

export function GmailCredentialForm() {
  const { formData, updateFormField } = useCredentialFormStore();

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="client_id">Client ID</Label>
        <Input
          id="client_id"
          type="password"
          placeholder="Enter your Google OAuth client ID"
          value={formData.client_id || ""}
          onChange={(e) => updateFormField("client_id", e.target.value)}
          required
        />
        <p className="mt-1 text-muted-foreground text-sm">
          Get your client ID from the Google Cloud Console
        </p>
      </div>
      <div>
        <Label htmlFor="client_secret">Client Secret</Label>
        <Input
          id="client_secret"
          type="password"
          placeholder="Enter your Google OAuth client secret"
          value={formData.client_secret || ""}
          onChange={(e) => updateFormField("client_secret", e.target.value)}
          required
        />
        <p className="mt-1 text-muted-foreground text-sm">
          Get your client secret from the Google Cloud Console
        </p>
      </div>
      <div>
        <Label htmlFor="access_token">Access Token</Label>
        <Input
          id="access_token"
          type="password"
          placeholder="Enter your Gmail access token"
          value={formData.access_token || ""}
          onChange={(e) => updateFormField("access_token", e.target.value)}
          required
        />
        <p className="mt-1 text-muted-foreground text-sm">
          Obtain via OAuth flow or refresh token
        </p>
      </div>
      <div>
        <Label htmlFor="refresh_token">Refresh Token</Label>
        <Input
          id="refresh_token"
          type="password"
          placeholder="Enter your Gmail refresh token"
          value={formData.refresh_token || ""}
          onChange={(e) => updateFormField("refresh_token", e.target.value)}
          required
        />
        <p className="mt-1 text-muted-foreground text-sm">
          Obtain via OAuth flow
        </p>
      </div>
    </div>
  );
}
