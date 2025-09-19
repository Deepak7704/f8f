import { Handle, Position, type NodeProps } from "@xyflow/react";
import { useState } from "react";
import { TelegramDialog } from "@/components/form/telegram/dialogs/dialog";
import { Send } from "lucide-react";
import { useWorkflowStore } from "@/store";

interface TelegramNodeData {
  chatId?: string;
  message?: string;
  parseMode?: "Markdown" | "HTML" | "MarkdownV2";
  disableNotification?: boolean;
  replyToMessageId?: string;
  selectedFields?: string[];
  onUpdate?: (nodeId: string, newData: any) => void;
  workflowParameters?: Record<string, any>;
}

export function TelegramNode({ data, id }: NodeProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const nodeData = data as TelegramNodeData;
  const { webhookParameters, nodeOutputs } = useWorkflowStore();

  const handleSave = (formData: TelegramNodeData) => {
    if (nodeData.onUpdate) {
      nodeData.onUpdate(id, { ...nodeData, ...formData });
    }
  };

  return (
    <>
      <div
        className="px-4 py-2 shadow-md rounded-md bg-background border-2 border-border cursor-pointer hover:border-accent"
        onClick={() => setIsDialogOpen(true)}
      >
        <div className="flex items-center">
          <Send className="w-4 h-4 mr-2" />
          <div className="ml-2">
            <div className="text-lg font-bold text-foreground">Telegram</div>
            <div className="text-muted-foreground text-sm">
              {nodeData.chatId
                ? `To: ${nodeData.chatId}`
                : "Configure Telegram"}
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

      <TelegramDialog
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        initialData={nodeData}
        onSave={handleSave}
        availableParameters={{
          // Workflow parameters
          ...Object.entries(nodeData.workflowParameters || {}).reduce(
            (acc, [key, value]) => {
              acc[key] = { type: typeof value, value };
              return acc;
            },
            {} as Record<string, any>,
          ),
          // Full webhook params
          ...webhookParameters.queryParameters,
          ...webhookParameters.bodyParameters,
          // Simple webhook params
          ...Object.entries(webhookParameters.queryParameters).reduce(
            (acc, [key, param]) => {
              const simple = key.split(".").pop()!;
              if (!acc[simple]) acc[simple] = param;
              return acc;
            },
            {} as Record<string, any>,
          ),
          ...Object.entries(webhookParameters.bodyParameters).reduce(
            (acc, [key, param]) => {
              const simple = key.split(".").pop()!;
              if (!acc[simple]) acc[simple] = param;
              return acc;
            },
            {} as Record<string, any>,
          ),
          // Node outputs
          ...Object.fromEntries(
            Object.entries(nodeOutputs).map(([nodeId, outputs]) => [
              nodeId,
              Object.keys(outputs).join(", "),
            ]),
          ),
        }}
      />
    </>
  );
}
