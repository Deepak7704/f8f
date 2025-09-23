import { Link } from "@tanstack/react-router";
import type { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table";
import type { Execution } from "@/hooks/mutation/executions";
import { useExecutionsQuery } from "@/hooks/query/executions";

enum TaskStatus {
  pending = "pending",
  in_progress = "in_progress",
  completed = "completed",
  failed = "failed",
}

const columns: ColumnDef<Execution>[] = [
  {
    accessorKey: "_id",
    header: "ID",
    cell: ({ row }) => (
      <Link
        to="/executions/$executionId"
        params={{ executionId: row.original._id }}
        className="font-mono text-gray-600 text-sm hover:underline"
      >
        {(row.getValue("_id") as string).slice(-8)}
      </Link>
    ),
  },
  {
    id: "workflow",
    header: "Workflow",
    cell: ({ row }) => (row.original.workflowId as any)?.title || "Unknown",
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.getValue("status") as string;
      const variants: Record<string, "secondary" | "default" | "destructive"> =
        {
          pending: "secondary",
          in_progress: "default",
          completed: "default",
          failed: "destructive",
        };
      return (
        <Badge variant={variants[status] || "secondary"}>
          {status.replace("_", " ")}
        </Badge>
      );
    },
  },
  {
    accessorKey: "totalTasks",
    header: "Total Tasks",
  },
  {
    accessorKey: "taskDone",
    header: "Tasks Done",
  },
  {
    accessorKey: "createdAt",
    header: "Started",
    cell: ({ row }) => format(new Date(row.getValue("createdAt")), "PPp"),
  },
  {
    accessorKey: "updatedAt",
    header: "Updated",
    cell: ({ row }) => format(new Date(row.getValue("updatedAt")), "PPp"),
  },
];

export function ExecutionsTable() {
  const { data: executions = [], isLoading } = useExecutionsQuery();

  return (
    <DataTable
      columns={columns}
      data={executions}
      isLoading={isLoading}
      pageSize={10}
    />
  );
}
