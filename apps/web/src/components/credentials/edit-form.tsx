import { useQueryClient } from "@tanstack/react-query";
import React from "react";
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
import {
  type Credential,
  useUpdateCredentialMutation,
} from "@/hooks/mutation/credentials";
import { useCredentialFormStore } from "@/store/credentials";
import { ResendCredentialForm } from "./form/platforms/resend/input-form";
import { TelegramCredentialForm } from "./form/platforms/telegram/input-form";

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
  // Add more platforms as needed
];

interface CredentialEditFormProps {
  credential: Credential;
  onSuccess?: () => void;
}

export function CredentialEditForm({
  credential,
  onSuccess,
}: CredentialEditFormProps) {
  const { selectedPlatform, title, formData, setSelectedPlatform, setTitle } =
    useCredentialFormStore();

  const queryClient = useQueryClient();
  const updateCredentialMutation = useUpdateCredentialMutation();

  // Initialize form with existing credential data
  React.useEffect(() => {
    setTitle(credential.title);
    setSelectedPlatform(credential.platform);
    // Convert data object to formData format (assuming data contains the fields)
    const initialFormData: Record<string, string> = {};
    Object.entries(credential.data || {}).forEach(([key, value]) => {
      initialFormData[key] = String(value);
    });
    // Set form data directly
    useCredentialFormStore.setState({ formData: initialFormData });
  }, [credential, setTitle, setSelectedPlatform]);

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

    const credentialData = {
      title: title.trim(),
      platform: selectedPlatform,
      data: formData,
    };

    updateCredentialMutation.mutate(
      { id: credential._id, data: credentialData },
      {
        onSuccess: () => {
          toast.success("Credential updated successfully");
          // Invalidate credentials query to refresh the table
          queryClient.invalidateQueries({ queryKey: ["credentials"] });
          queryClient.invalidateQueries({
            queryKey: ["credential", credential._id],
          });
          // Call onSuccess callback (e.g., to close dialog)
          onSuccess?.();
        },
        onError: () => {
          toast.error("Failed to update credential");
        },
      },
    );
  };

  const renderPlatformForm = () => {
    switch (selectedPlatform) {
      case "telegram":
        return <TelegramCredentialForm />;
      case "resend":
        return <ResendCredentialForm />;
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
        disabled={updateCredentialMutation.isPending}
      >
        {updateCredentialMutation.isPending
          ? "Updating..."
          : "Update Credential"}
      </Button>
    </form>
  );
}
