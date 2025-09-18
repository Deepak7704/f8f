import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { X } from "lucide-react";

interface TelegramFormData {
  chatId: string;
  message: string;
  parseMode?: "Markdown" | "HTML" | "MarkdownV2";
  disableNotification?: boolean;
  replyToMessageId?: string;
  selectedFields: string[];
}

interface TelegramFormValidation {
  chatId: boolean;
  message: boolean;
  parseMode?: boolean;
  disableNotification?: boolean;
  replyToMessageId?: boolean;
  selectedFields: boolean;
}

interface TelegramDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: Partial<TelegramFormData>;
  onSave: (data: TelegramFormData) => void;
  availableFields?: string[];
}

const PARSE_MODES = ["Markdown", "HTML", "MarkdownV2"] as const;

export function TelegramDialog({
  isOpen,
  onOpenChange,
  initialData,
  onSave,
  availableFields = [],
}: TelegramDialogProps) {
  const [formData, setFormData] = useState<TelegramFormData>({
    chatId: initialData?.chatId || "",
    message: initialData?.message || "",
    parseMode: initialData?.parseMode,
    disableNotification: initialData?.disableNotification ?? false,
    replyToMessageId: initialData?.replyToMessageId || "",
    selectedFields: initialData?.selectedFields || [],
  });

  const [validation, setValidation] = useState<TelegramFormValidation>({
    chatId: true,
    message: true,
    parseMode: true,
    disableNotification: true,
    replyToMessageId: true,
    selectedFields: true,
  });

  const validateForm = (): boolean => {
    const newValidation: TelegramFormValidation = {
      chatId: !!formData.chatId.trim(),
      message: !!formData.message.trim(),
      parseMode: true,
      disableNotification: true,
      replyToMessageId:
        !formData.replyToMessageId || /^\d+$/.test(formData.replyToMessageId),
      selectedFields: formData.selectedFields.length > 0,
    };

    setValidation(newValidation);
    return Object.values(newValidation).every((v) => v);
  };

  const handleSave = () => {
    if (validateForm()) {
      onSave(formData);
      onOpenChange(false);
    }
  };

  const toggleField = (field: string) => {
    setFormData((prev) => ({
      ...prev,
      selectedFields: prev.selectedFields.includes(field)
        ? prev.selectedFields.filter((f) => f !== field)
        : [...prev.selectedFields, field],
    }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Configure Telegram Action</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Chat ID */}
          <div>
            <Label htmlFor="chatId">Chat ID *</Label>
            <Input
              id="chatId"
              value={formData.chatId}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, chatId: e.target.value }))
              }
              placeholder="@username or chat ID"
            />
            {!validation.chatId && (
              <p className="text-sm text-red-500 mt-1">Chat ID is required</p>
            )}
          </div>

          {/* Message */}
          <div>
            <Label htmlFor="message">Message *</Label>
            <textarea
              id="message"
              value={formData.message}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, message: e.target.value }))
              }
              placeholder="Message to send"
              className="w-full px-3 py-2 border border-gray-300 rounded-md min-h-[100px]"
            />
            {!validation.message && (
              <p className="text-sm text-red-500 mt-1">Message is required</p>
            )}
          </div>

          {/* Parse Mode and Options */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="parseMode">Parse Mode (Optional)</Label>
              <select
                id="parseMode"
                value={formData.parseMode || ""}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    parseMode:
                      (e.target.value as typeof formData.parseMode) ||
                      undefined,
                  }))
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="">None</option>
                {PARSE_MODES.map((mode) => (
                  <option key={mode} value={mode}>
                    {mode}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label htmlFor="replyToMessageId">
                Reply to Message ID (Optional)
              </Label>
              <Input
                id="replyToMessageId"
                value={formData.replyToMessageId}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    replyToMessageId: e.target.value,
                  }))
                }
                placeholder="123456789"
              />
              {!validation.replyToMessageId && (
                <p className="text-sm text-red-500 mt-1">
                  Must be a valid message ID (numbers only)
                </p>
              )}
            </div>
          </div>

          {/* Disable Notification */}
          <div className="flex items-center space-x-2">
            <Checkbox
              id="disableNotification"
              checked={formData.disableNotification}
              onCheckedChange={(checked) =>
                setFormData((prev) => ({
                  ...prev,
                  disableNotification: !!checked,
                }))
              }
            />
            <Label htmlFor="disableNotification">Disable Notification</Label>
          </div>

          {/* Selected Fields */}
          <div>
            <Label>Fields to Use from Previous Nodes</Label>
            <div className="space-y-2">
              {availableFields.map((field) => (
                <div key={field} className="flex items-center space-x-2">
                  <Checkbox
                    id={field}
                    checked={formData.selectedFields.includes(field)}
                    onCheckedChange={() => toggleField(field)}
                  />
                  <Label htmlFor={field}>{field}</Label>
                </div>
              ))}
              {availableFields.length === 0 && (
                <p className="text-sm text-gray-500">
                  No fields available from previous nodes
                </p>
              )}
            </div>
            {!validation.selectedFields && (
              <p className="text-sm text-red-500 mt-1">
                At least one field must be selected
              </p>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save Configuration</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
