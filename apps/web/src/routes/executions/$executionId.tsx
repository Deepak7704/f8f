import { createFileRoute, redirect } from "@tanstack/react-router";
import { useAuthStore } from "@/store/auth";

export const Route = createFileRoute("/executions/$executionId")({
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
  return <div>Hello "/executions/$executionId"!</div>;
}
