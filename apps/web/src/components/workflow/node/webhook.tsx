import { Handle, Position, type NodeProps } from "@xyflow/react";
import { useState } from "react";
import { WebhookDialog } from "@/components/form/webhook/dialogs/dialog";
import { Webhook } from "lucide-react";

export function WebhookNode({ data, id }: NodeProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleSave = (formData: any) => {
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
          <Webhook className="w-4 h-4 mr-2" />
          <div className="ml-2">
            <div className="text-lg font-bold">Webhook</div>
            <div className="text-gray-500 text-sm">
              {data.path ? `Path: ${data.path}` : "Configure webhook"}
            </div>
          </div>
        </div>

        <Handle
          type="source"
          position={Position.Bottom}
          className="w-3 h-3 bg-green-500"
        />
      </div>

      <WebhookDialog
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        initialData={data}
        onSave={handleSave}
        availableFields={(data as any).availableFields || []}
      />
    </>
  );
}
