import { createFileRoute, redirect } from "@tanstack/react-router";
import { useAuthStore } from "@/store/auth";
import { ExecutionsTable } from "@/components/tables/executions-table";

export const Route = createFileRoute("/executions/")({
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
      <h1 className="text-2xl font-bold mb-6">Executions</h1>
      <ExecutionsTable />
    </div>
  );
}
