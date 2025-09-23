import { createFileRoute, redirect } from "@tanstack/react-router";
import { format } from "date-fns";
import { Calendar, Edit, Key, Shield } from "lucide-react";
import React, { useState } from "react";
import { CredentialEditForm } from "@/components/credentials/edit-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useCredentialQuery } from "@/hooks/query/credentials";
import { useAuthStore } from "@/store/auth";

export const Route = createFileRoute("/credentials/$credentialId")({
  component: RouteComponent,
  beforeLoad: () => {
    const { isAuthenticated, isLoading } = useAuthStore.getState();

    // If still loading, don't redirect yet
    if (isLoading) {
      return;
    }

    if (!isAuthenticated) {
      throw redirect({ to: "/login" });
    }
  },
});

function RouteComponent() {
  const { credentialId } = Route.useParams();
  const {
    data: credential,
    isLoading,
    error,
  } = useCredentialQuery(credentialId);
  const [editDialogOpen, setEditDialogOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="container mx-auto py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-1/3 rounded bg-muted" />
          <div className="h-32 rounded bg-muted" />
          <div className="h-64 rounded bg-muted" />
        </div>
      </div>
    );
  }

  if (error || !credential) {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center">
          <Shield className="mx-auto h-12 w-12 text-muted-foreground" />
          <h2 className="mt-4 font-semibold text-xl">Credential not found</h2>
          <p className="text-muted-foreground">
            The credential you're looking for doesn't exist or you don't have
            access to it.
          </p>
        </div>
      </div>
    );
  }

  const getPlatformIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case "telegram":
        return "📱";
      case "resend":
        return "📧";
      default:
        return "🔑";
    }
  };

  const getPlatformColor = (platform: string) => {
    switch (platform.toLowerCase()) {
      case "telegram":
        return "bg-blue-100 text-blue-800";
      case "resend":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const dataKeys = Object.keys(credential.data || {});
  const maskedData = Object.fromEntries(
    dataKeys.map((key) => [
      key,
      key.toLowerCase().includes("token") ||
      key.toLowerCase().includes("key") ||
      key.toLowerCase().includes("secret")
        ? "••••••••••••••••"
        : credential.data[key],
    ]),
  );

  return (
    <div className="container mx-auto space-y-6 py-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="text-4xl">{getPlatformIcon(credential.platform)}</div>
          <div>
            <h1 className="font-bold text-3xl">{credential.title}</h1>
            <div className="mt-2 flex items-center gap-2">
              <Badge className={getPlatformColor(credential.platform)}>
                {credential.platform}
              </Badge>
              <span className="font-mono text-muted-foreground text-sm">
                ID: {credential._id.slice(-8)}
              </span>
            </div>
          </div>
        </div>
        <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Edit className="mr-2 h-4 w-4" />
              Edit Credential
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Edit Credential</DialogTitle>
            </DialogHeader>
            <CredentialEditForm
              credential={credential}
              onSuccess={() => setEditDialogOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Overview Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="h-5 w-5" />
            Overview
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="font-medium text-muted-foreground text-sm">
                Title
              </label>
              <p className="font-medium">{credential.title}</p>
            </div>
            <div>
              <label className="font-medium text-muted-foreground text-sm">
                Platform
              </label>
              <p className="font-medium capitalize">{credential.platform}</p>
            </div>
            <div>
              <label className="flex items-center gap-1 font-medium text-muted-foreground text-sm">
                <Calendar className="h-4 w-4" />
                Created
              </label>
              <p className="font-medium">
                {format(new Date(credential.createdAt), "PPp")}
              </p>
            </div>
            <div>
              <label className="flex items-center gap-1 font-medium text-muted-foreground text-sm">
                <Calendar className="h-4 w-4" />
                Last Updated
              </label>
              <p className="font-medium">
                {format(new Date(credential.updatedAt), "PPp")}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Configuration Data */}
      <Card>
        <CardHeader>
          <CardTitle>Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          {dataKeys.length > 0 ? (
            <div className="space-y-3">
              {Object.entries(maskedData).map(([key, value]) => (
                <div
                  key={key}
                  className="flex items-center justify-between rounded-lg bg-muted/50 p-3"
                >
                  <span className="font-medium capitalize">
                    {key.replace(/([A-Z])/g, " $1")}
                  </span>
                  <code className="rounded bg-background px-2 py-1 font-mono text-sm">
                    {String(value)}
                  </code>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-8 text-center text-muted-foreground">
              No configuration data available
            </p>
          )}
        </CardContent>
      </Card>

      {/* Raw Data (for debugging) */}
      <Card>
        <CardHeader>
          <CardTitle>Raw Data</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg bg-muted p-4">
            <pre className="overflow-x-auto text-xs">
              {JSON.stringify(credential, null, 2)}
            </pre>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
