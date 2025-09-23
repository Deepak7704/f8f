import { Link } from "@tanstack/react-router";
import type { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table";
import { useWorkflowsQuery } from "@/hooks/query/workflows";

type Workflow = {
  _id: string;
  title: string;
  enabled: boolean;
  userId: string;
  createdAt: string;
  updatedAt: string;
  workflowNodes: any[];
  workflowConnections: any[];
};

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
    accessorKey: "workflowNodes",
    header: "Nodes",
    cell: ({ row }) => row.original.workflowNodes?.length || 0,
  },
  {
    accessorKey: "workflowConnections",
    header: "Connections",
    cell: ({ row }) => row.original.workflowConnections?.length || 0,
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
