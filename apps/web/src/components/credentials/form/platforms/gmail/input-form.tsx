import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useCredentialFormStore } from "@/store/credentials";

export function GmailCredentialForm() {
  const { title } = useCredentialFormStore();
  const [isConnecting, setIsConnecting] = useState(false);

  useEffect(() => {
    // Check if user just returned from OAuth linking
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("linked") === "gmail") {
      // Remove the param from URL
      const newUrl = window.location.pathname;
      window.history.replaceState({}, "", newUrl);

      toast.success("Gmail connected successfully!");
      // Refresh the page to show new credential
      window.location.reload();
    } else if (urlParams.get("error")) {
      // Handle OAuth errors
      const error = urlParams.get("error");
      toast.error(
        `Gmail connection failed: ${decodeURIComponent(error || "")}`,
      );
      // Remove the param from URL
      const newUrl = window.location.pathname;
      window.history.replaceState({}, "", newUrl);
    }
  }, []);

  const createGmailCredential = async (titleToUse?: string) => {
    const titleForCredential = titleToUse || title.trim();
    if (!titleForCredential) {
      toast.error("Title is required");
      return;
    }

    try {
      console.log("Creating Gmail credential with title:", titleForCredential);
      const response = await fetch(
        `${import.meta.env.VITE_SERVER_URL || "http://localhost:3000"}/api/v1/credentials/create-gmail`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ title: titleForCredential }),
        },
      );

      console.log("Response status:", response.status);
      if (!response.ok) {
        const error = await response.json();
        console.error("Response error:", error);
        throw new Error(error.error || "Failed to create credential");
      }

      const result = await response.json();
      console.log("Credential created successfully:", result);
      toast.success("Gmail connected successfully!");
      // Refresh the page to show new credential
      window.location.reload();
    } catch (error) {
      console.error("Gmail credential creation failed:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to connect Gmail",
      );
    }
  };

  const handleConnectGmail = async () => {
    if (!title.trim()) {
      toast.error("Please enter a title first");
      return;
    }

    setIsConnecting(true);
    try {
      // Start Gmail OAuth flow
      const response = await fetch(
        `${import.meta.env.VITE_SERVER_URL || "http://localhost:3000"}/api/v1/credentials/start-gmail-oauth`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ title: title.trim() }),
        },
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to start Gmail OAuth");
      }

      const { authorizationUrl } = await response.json();

      // Redirect to Google OAuth
      window.location.href = authorizationUrl;
    } catch (error) {
      console.error("Gmail OAuth start failed:", error);
      toast.error("Failed to start Gmail connection");
      setIsConnecting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <Label>Connect Gmail</Label>
        <p className="mt-1 text-muted-foreground text-sm">
          Click the button below to connect your Gmail account with readonly
          access.
        </p>
        <Button
          onClick={handleConnectGmail}
          disabled={isConnecting}
          className="mt-2 w-full"
        >
          {isConnecting ? "Connecting..." : "Connect Gmail"}
        </Button>
      </div>
    </div>
  );
}
