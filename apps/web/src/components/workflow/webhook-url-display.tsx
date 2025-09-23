import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Workflow } from "@/hooks/query/workflows";

interface WebhookUrlDisplayProps {
  workflow?: Workflow | null;
}

export function WebhookUrlDisplay({ workflow }: WebhookUrlDisplayProps) {
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  if (!workflow) {
    return null;
  }

  // Find webhook nodes with URLs
  const webhookNodes = Object.entries(workflow.nodes || {})
    .filter(
      ([id, node]: [string, any]) => node.type === "webhook" && node.data?.url,
    )
    .map(([id, node]) => ({ id, ...node }));

  if (!webhookNodes || webhookNodes.length === 0) {
    return null;
  }

  const handleCopyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      toast.success("URL copied to clipboard");
      setTimeout(() => setCopiedUrl(null), 2000);
    } catch (error) {
      toast.error("Failed to copy URL");
    }
  };

  return (
    <div className="mb-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Webhook URLs</CardTitle>
          <CardDescription>
            Use these URLs to trigger your workflow from external services.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {webhookNodes.map((node) => {
              const url = (node.data as any)?.url;
              const path = (node.data as any)?.path || "/";
              const method = (node.data as any)?.method || "POST";

              if (!url) return null;

              return (
                <div
                  key={node.id}
                  className="flex items-center justify-between rounded-md bg-muted p-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex items-center gap-2">
                      <span className="font-medium text-muted-foreground text-sm">
                        {method}
                      </span>
                      <span className="text-muted-foreground text-sm">
                        {path}
                      </span>
                    </div>
                    <code className="break-all text-foreground text-sm">
                      {url}
                    </code>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleCopyUrl(url)}
                    className="ml-2 flex-shrink-0"
                  >
                    {copiedUrl === url ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
