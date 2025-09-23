import { createFileRoute, redirect } from "@tanstack/react-router";
import { format } from "date-fns";
import { CheckCircle, Clock, Play, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useExecutionQuery } from "@/hooks/query/executions";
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
  const { executionId } = Route.useParams();
  const { data: execution, isLoading, error } = useExecutionQuery(executionId);

  if (isLoading) {
    return (
      <div className="container mx-auto py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-1/3 rounded bg-muted" />
          <div className="h-32 rounded bg-muted" />
          <div className="h-64 rounded bg-muted" />
        </div>
      </div>
    );
  }

  if (error || !execution) {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center">
          <XCircle className="mx-auto h-12 w-12 text-destructive" />
          <h2 className="mt-4 font-semibold text-xl">Execution not found</h2>
          <p className="text-muted-foreground">
            The execution you're looking for doesn't exist or you don't have
            access to it.
          </p>
        </div>
      </div>
    );
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "failed":
        return <XCircle className="h-4 w-4 text-red-500" />;
      case "in_progress":
        return <Play className="h-4 w-4 text-blue-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "completed":
        return "default";
      case "failed":
        return "destructive";
      case "in_progress":
        return "secondary";
      default:
        return "outline";
    }
  };

  const progressPercentage =
    execution.totalTasks > 0
      ? (execution.taskDone / execution.totalTasks) * 100
      : 0;

  return (
    <div className="container mx-auto space-y-6 py-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-bold text-3xl">Execution Details</h1>
          <p className="font-mono text-muted-foreground text-sm">
            ID: {execution._id.slice(-8)}
          </p>
        </div>
        <Badge
          variant={getStatusVariant(execution.status)}
          className="flex items-center gap-2"
        >
          {getStatusIcon(execution.status)}
          {execution.status.replace("_", " ")}
        </Badge>
      </div>

      {/* Overview Card */}
      <Card>
        <CardHeader>
          <CardTitle>Overview</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="font-medium text-muted-foreground text-sm">
                Workflow
              </label>
              <p className="font-medium">
                {execution.workflow?.title || "Unknown"}
              </p>
            </div>
            <div>
              <label className="font-medium text-muted-foreground text-sm">
                Progress
              </label>
              <div className="mt-1 flex items-center gap-2">
                <Progress value={progressPercentage} className="flex-1" />
                <span className="text-muted-foreground text-sm">
                  {execution.taskDone}/{execution.totalTasks}
                </span>
              </div>
            </div>
            <div>
              <label className="font-medium text-muted-foreground text-sm">
                Started
              </label>
              <p className="font-medium">
                {format(new Date(execution.createdAt), "PPp")}
              </p>
            </div>
            <div>
              <label className="font-medium text-muted-foreground text-sm">
                Last Updated
              </label>
              <p className="font-medium">
                {format(new Date(execution.updatedAt), "PPp")}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Error Display */}
      {execution.status === "failed" && execution.error && (
        <Card className="border-destructive">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <XCircle className="h-5 w-5" />
              Execution Failed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg bg-destructive/10 p-4">
              <pre className="whitespace-pre-wrap text-sm">
                {JSON.stringify(execution.error, null, 2)}
              </pre>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Input Payload */}
      <Card>
        <CardHeader>
          <CardTitle>Input Payload</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg bg-muted p-4">
            <pre className="overflow-x-auto text-sm">
              {JSON.stringify(execution.inputPayload, null, 2)}
            </pre>
          </div>
        </CardContent>
      </Card>

      {/* Output Payload */}
      <Card>
        <CardHeader>
          <CardTitle>Output Payload</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg bg-muted p-4">
            <pre className="overflow-x-auto text-sm">
              {JSON.stringify(execution.outputPayload, null, 2)}
            </pre>
          </div>
        </CardContent>
      </Card>

      {/* Workflow Nodes */}
      {execution.workflow?.nodes && (
        <Card>
          <CardHeader>
            <CardTitle>Workflow Nodes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(execution.workflow.nodes).map(
                ([nodeId, node]: [string, any]) => (
                  <div key={nodeId} className="rounded-lg border p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <h4 className="font-medium">{node.type} Node</h4>
                      <Badge variant="outline" className="font-mono text-xs">
                        {nodeId}
                      </Badge>
                    </div>
                    <div className="rounded bg-muted/50 p-3">
                      <pre className="overflow-x-auto text-xs">
                        {JSON.stringify(node.data, null, 2)}
                      </pre>
                    </div>
                  </div>
                ),
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
