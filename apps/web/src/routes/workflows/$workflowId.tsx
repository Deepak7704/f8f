import { createFileRoute, redirect } from "@tanstack/react-router";
import { Editor } from "@/components/workflow/editor";
import { useAuthStore } from "@/store/auth";

export const Route = createFileRoute("/workflows/$workflowId")({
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
  const { workflowId } = Route.useParams();
  return (
    <div className="container mx-auto my-auto h-full px-4 py-4">
      <div className="h-full w-full">
        <Editor workflowId={workflowId} />
      </div>
    </div>
  );
}
