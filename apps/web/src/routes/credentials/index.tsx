import { createFileRoute, redirect } from "@tanstack/react-router";
import { CredentialDialog } from "@/components/credentials/form/dialog";
import { CredentialsTable } from "@/components/tables/credentials-table";
import { useAuthStore } from "@/store/auth";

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
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-bold text-2xl">Credentials</h1>
          <p className="mt-1 text-muted-foreground">
            Manage your API credentials for different platforms.
          </p>
        </div>
        <CredentialDialog />
      </div>
      <CredentialsTable />
    </div>
  );
}
