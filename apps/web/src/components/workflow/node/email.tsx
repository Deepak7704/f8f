import { Handle, Position, type NodeProps } from "@xyflow/react";
import { useState } from "react";
import { EmailDialog } from "@/components/form/email/dialogs/dialog";
import { Mail } from "lucide-react";

export function EmailNode({ data, id }: NodeProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleSave = (formData: any) => {
    // Update node data via callback
    if ((data as any).onUpdate) {
      (data as any).onUpdate(id, { ...data, ...formData });
    }
  };

  return (
    <>
      <div
        className="px-4 py-2 shadow-md rounded-md bg-white border-2 border-stone-400 cursor-pointer hover:border-stone-600"
        onClick={() => setIsDialogOpen(true)}
      >
        <div className="flex items-center">
          <Mail className="w-4 h-4 mr-2" />
          <div className="ml-2">
            <div className="text-lg font-bold">Email</div>
            <div className="text-gray-500 text-sm">
              {data.to ? `To: ${data.to}` : "Configure email"}
            </div>
          </div>
        </div>

        <Handle
          type="target"
          position={Position.Top}
          className="w-3 h-3 bg-blue-500"
        />
        <Handle
          type="source"
          position={Position.Bottom}
          className="w-3 h-3 bg-blue-500"
        />
      </div>

      <EmailDialog
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        initialData={data}
        onSave={handleSave}
        availableFields={(data as any).availableFields || []}
      />
    </>
  );
}
