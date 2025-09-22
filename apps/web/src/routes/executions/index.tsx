import { createFileRoute, redirect } from "@tanstack/react-router";
import { ExecutionsTable } from "@/components/tables/executions-table";
import { useAuthStore } from "@/store/auth";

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
      <h1 className="mb-6 font-bold text-2xl">Executions</h1>
      <ExecutionsTable />
    </div>
  );
}
