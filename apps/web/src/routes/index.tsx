import { authClient } from "@/lib/auth-client";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Editor } from "@/components/workflow/editor";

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
        <pre className="overflow-x-auto font-mono text-sm mb-8">
          {TITLE_TEXT}
        </pre>
        <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto">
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
    <div className="container mx-auto my-auto h-screen px-4 py-4">
      <Editor />
    </div>
  );
}
