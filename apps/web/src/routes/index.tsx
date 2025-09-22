import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Editor } from "@/components/workflow/editor";
import { authClient } from "@/lib/auth-client";

export const Route = createFileRoute("/")({
  component: HomeComponent,
});

const TITLE_TEXT = `
███████╗ █████╗ ███████╗
██╔════╝██╔══██╗██╔════╝
█████╗  ╚█████╔╝█████╗  
██╔══╝  ██╔══██╗██╔══╝  
██║     ╚█████╔╝██║     
╚═╝      ╚════╝ ╚═╝     
 `;

function HomeComponent() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return <div>Loading...</div>;
  }

  if (!session) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-4 text-center">
        <pre className="mb-8 overflow-x-auto font-mono text-sm">
          {TITLE_TEXT}
        </pre>
        <p className="mx-auto mb-12 max-w-2xl text-gray-600 text-xl">
          Create and manage your workflows with our intuitive visual editor.
          Build complex processes with ease using drag-and-drop functionality.
        </p>
        <div className="flex justify-center">
          <Link to="/login">
            <Button>Get Started</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto my-auto h-full px-4 py-4">
      <Editor />
    </div>
  );
}
