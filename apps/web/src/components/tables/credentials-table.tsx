import { Link } from "@tanstack/react-router";
import type { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table";
import type { Credential } from "@/hooks/mutation/credentials";
import { useCredentialsQuery } from "@/hooks/query/credentials";

const columns: ColumnDef<Credential>[] = [
  {
    accessorKey: "title",
    header: "Title",
    cell: ({ row }) => (
      <Link
        to="/credentials/$credentialId"
        params={{ credentialId: row.original._id }}
        className="text-gray-600 hover:underline"
      >
        {row.getValue("title")}
      </Link>
    ),
  },
  {
    accessorKey: "platform",
    header: "Platform",
    cell: ({ row }) => (
      <Badge variant="outline">{row.getValue("platform")}</Badge>
    ),
  },
  {
    accessorKey: "data",
    header: "Data Keys",
    cell: ({ row }) => {
      const data = row.getValue("data") as Record<string, any>;
      return Object.keys(data || {}).length;
    },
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

export function CredentialsTable() {
  const { data: credentials = [], isLoading } = useCredentialsQuery();

  return (
    <DataTable
      columns={columns}
      data={credentials}
      isLoading={isLoading}
      pageSize={10}
    />
  );
}
