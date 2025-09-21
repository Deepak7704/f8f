import { createFileRoute, redirect } from "@tanstack/react-router";
import { useAuthStore } from "@/store/auth";
import { CredentialsTable } from "@/components/tables/credentials-table";
import { CredentialDialog } from "@/components/credentials/form/dialog";

export const Route = createFileRoute("/credentials/")({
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
  return (
    <div className="container mx-auto py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Credentials</h1>
          <p className="text-muted-foreground mt-1">
            Manage your API credentials for different platforms.
          </p>
        </div>
        <CredentialDialog />
      </div>
      <CredentialsTable />
    </div>
  );
}
