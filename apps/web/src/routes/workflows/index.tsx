import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { WorkflowsTable } from "@/components/tables/workflows-table";
import { Button } from "@/components/ui/button";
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
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-bold text-2xl">Workflows</h1>
        <Button asChild>
          <Link to="/workflows/new">Create Workflow</Link>
        </Button>
      </div>
      <WorkflowsTable />
    </div>
  );
}
