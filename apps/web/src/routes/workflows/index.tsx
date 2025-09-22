import { createFileRoute, redirect } from "@tanstack/react-router";
import { WorkflowsTable } from "@/components/tables/workflows-table";
import { useAuthStore } from "@/store/auth";

export const Route = createFileRoute("/workflows/")({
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
      <h1 className="mb-6 font-bold text-2xl">Workflows</h1>
      <WorkflowsTable />
    </div>
  );
}
