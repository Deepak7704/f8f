import Header from "@/components/header";
import Loader from "@/components/loader";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import {
  HeadContent,
  Outlet,
  createRootRouteWithContext,
  useRouterState,
} from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import "../index.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Sidebar } from "@/components/sidebar";
import { useWorkflowStore } from "@/store";
import { authClient } from "@/lib/auth-client";

export interface RouterAppContext {}

export const Route = createRootRouteWithContext<RouterAppContext>()({
  component: RootComponent,
  head: () => ({
    meta: [
      {
        title: "f8f",
      },
      {
        name: "description",
        content: "f8f is a workflow creation application",
      },
    ],
    links: [
      {
        rel: "icon",
        href: "/favicon.ico",
      },
    ],
  }),
});

export const queryClient = new QueryClient();

function RootComponent() {
  const isFetching = useRouterState({
    select: (s) => s.isLoading,
  });
  const { data: session } = authClient.useSession();
  const { addNode } = useWorkflowStore();

  return (
    <>
      <QueryClientProvider client={queryClient}>
        <HeadContent />
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          disableTransitionOnChange
          storageKey="vite-ui-theme"
        >
          <div className="flex h-screen">
            {session && (
              <Sidebar
                className="sticky top-12 h-screen overflow-y-auto"
                onAddNode={addNode}
              />
            )}
            <div className="flex flex-col flex-1">
              <Header className="sticky top-0 z-10" />
              <main className="flex-1 overflow-hidden">
                {isFetching ? <Loader /> : <Outlet />}
              </main>
            </div>
          </div>
          <Toaster richColors />
        </ThemeProvider>
        <TanStackRouterDevtools position="bottom-left" />
      </QueryClientProvider>
    </>
  );
}
