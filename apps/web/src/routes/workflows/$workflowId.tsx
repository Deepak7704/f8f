import { createFileRoute, redirect } from "@tanstack/react-router";
import { authClient } from "@/lib/auth-client";
import { Editor } from "@/components/workflow/editor";

export const Route = createFileRoute("/workflows/$workflowId")({
  component: RouteComponent,
  beforeLoad: async () => {
    const { data: session } = await authClient.getSession();
    if (!session) {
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
