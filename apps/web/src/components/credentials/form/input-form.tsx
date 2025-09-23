import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreateCredentialMutation } from "@/hooks/mutation/credentials";
import { useCredentialFormStore } from "@/store/credentials";
import { GmailCredentialForm } from "./platforms/gmail/input-form";
import { ResendCredentialForm } from "./platforms/resend/input-form";
import { TelegramCredentialForm } from "./platforms/telegram/input-form";

const supportedPlatforms = [
  {
    value: "telegram",
    label: "Telegram",
    description: "Bot token for Telegram messaging",
  },
  {
    value: "resend",
    label: "Resend",
    description: "API key for Resend email service",
  },
  {
    value: "gmail",
    label: "Gmail",
    description: "OAuth credentials for Gmail API access",
  },
  // Add more platforms as needed
];

interface CredentialInputFormProps {
  onSuccess?: () => void;
}

export function CredentialInputForm({ onSuccess }: CredentialInputFormProps) {
  const {
    selectedPlatform,
    title,
    formData,
    setSelectedPlatform,
    setTitle,
    updateFormField,
    resetForm,
  } = useCredentialFormStore();

  const queryClient = useQueryClient();
  const createCredentialMutation = useCreateCredentialMutation();

  const handlePlatformChange = (platform: string) => {
    setSelectedPlatform(platform);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }

    if (!selectedPlatform) {
      toast.error("Platform is required");
      return;
    }

    // Validate required fields based on platform
    if (selectedPlatform === "telegram" && !formData.botToken) {
      toast.error("Bot token is required for Telegram");
      return;
    }

    if (selectedPlatform === "resend" && !formData.apiKey) {
      toast.error("API key is required for Resend");
      return;
    }

    if (selectedPlatform === "gmail") {
      if (!formData.client_id) {
        toast.error("Client ID is required for Gmail");
        return;
      }
      if (!formData.client_secret) {
        toast.error("Client secret is required for Gmail");
        return;
      }
      if (!formData.access_token) {
        toast.error("Access token is required for Gmail");
        return;
      }
      if (!formData.refresh_token) {
        toast.error("Refresh token is required for Gmail");
        return;
      }
    }

    const credentialData = {
      title: title.trim(),
      platform: selectedPlatform,
      data: formData,
    };

    createCredentialMutation.mutate(credentialData, {
      onSuccess: () => {
        toast.success("Credential created successfully");
        // Invalidate credentials query to refresh the table
        queryClient.invalidateQueries({ queryKey: ["credentials"] });
        // Reset form
        resetForm();
        // Call onSuccess callback (e.g., to close dialog)
        onSuccess?.();
      },
      onError: () => {
        toast.error("Failed to create credential");
      },
    });
  };

  const renderPlatformForm = () => {
    switch (selectedPlatform) {
      case "telegram":
        return <TelegramCredentialForm />;
      case "resend":
        return <ResendCredentialForm />;
      case "gmail":
        return <GmailCredentialForm />;
      default:
        return null;
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          placeholder="My Credential"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>

      <div>
        <Label htmlFor="platform">Platform</Label>
        <Select value={selectedPlatform} onValueChange={handlePlatformChange}>
          <SelectTrigger>
            <SelectValue placeholder="Select a platform" />
          </SelectTrigger>
          <SelectContent>
            {supportedPlatforms.map((platform) => (
              <SelectItem key={platform.value} value={platform.value}>
                {platform.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {selectedPlatform && (
        <div>
          <Label>Configuration</Label>
          {renderPlatformForm()}
        </div>
      )}

      <Button
        type="submit"
        className="w-full"
        disabled={createCredentialMutation.isPending}
      >
        {createCredentialMutation.isPending ? "Creating..." : "Add Credential"}
      </Button>
    </form>
  );
}
