import { Link } from "@tanstack/react-router";
import type { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table";
import { useWorkflowsQuery } from "@/hooks/query/workflows";

import type { Workflow } from "@/hooks/query/workflows";

const columns: ColumnDef<Workflow>[] = [
  {
    accessorKey: "title",
    header: "Title",
    cell: ({ row }) => (
      <Link
        to="/workflows/$workflowId"
        params={{ workflowId: row.original._id }}
        className="text-gray-600 hover:underline"
      >
        {row.getValue("title")}
      </Link>
    ),
  },
  {
    accessorKey: "enabled",
    header: "Status",
    cell: ({ row }) => (
      <Badge variant={row.getValue("enabled") ? "default" : "secondary"}>
        {row.getValue("enabled") ? "Enabled" : "Disabled"}
      </Badge>
    ),
  },
  {
    accessorKey: "nodes",
    header: "Nodes",
    cell: ({ row }) => Object.keys(row.original.nodes || {}).length,
  },
  {
    accessorKey: "connections",
    header: "Connections",
    cell: ({ row }) => Object.keys(row.original.connections || {}).length,
  },
  {
    accessorKey: "createdAt",
    header: "Created",
    cell: ({ row }) => format(new Date(row.getValue("createdAt")), "PPp"),
  },
  {
    accessorKey: "updatedAt",
    header: "Updated",
    cell: ({ row }) => format(new Date(row.getValue("updatedAt")), "PPp"),
  },
];

export function WorkflowsTable() {
  const { data: workflows = [], isLoading } = useWorkflowsQuery();

  return (
    <DataTable
      columns={columns}
      data={workflows}
      isLoading={isLoading}
      pageSize={10}
    />
  );
}
