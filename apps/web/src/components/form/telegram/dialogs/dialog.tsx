import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { X } from "lucide-react";

interface TelegramFormData {
  chatId: string;
  message: string;
  disableNotification?: boolean;
  replyToMessageId?: string;
}

interface TelegramFormValidation {
  chatId: boolean;
  message: boolean;
  parseMode?: boolean;
  disableNotification?: boolean;
  replyToMessageId?: boolean;
}

interface TelegramDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: Partial<TelegramFormData>;
  onSave: (data: TelegramFormData) => void;
  availableParameters?: Record<string, any>;
}

export function TelegramDialog({
  isOpen,
  onOpenChange,
  initialData,
  onSave,
  availableParameters = {},
}: TelegramDialogProps) {
  const [formData, setFormData] = useState<TelegramFormData>({
    chatId: initialData?.chatId || "",
    message: initialData?.message || "",
    disableNotification: initialData?.disableNotification ?? false,
    replyToMessageId: initialData?.replyToMessageId || "",
  });

  const [validation, setValidation] = useState<TelegramFormValidation>({
    chatId: true,
    message: true,
    parseMode: true,
    disableNotification: true,
    replyToMessageId: true,
  });

  const validateForm = (): boolean => {
    const newValidation: TelegramFormValidation = {
      chatId: !!formData.chatId.trim(),
      message: !!formData.message.trim(),
      parseMode: true,
      disableNotification: true,
      replyToMessageId:
        !formData.replyToMessageId || /^\d+$/.test(formData.replyToMessageId),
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
            <div className="space-y-2">
              <Select
                value={formData.chatId.startsWith("{{") ? formData.chatId : ""}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, chatId: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select parameter from webhook or workflow" />
                </SelectTrigger>
                <SelectContent>
                  {/* Workflow Parameters */}
                  {Object.keys(availableParameters).some(
                    (key) =>
                      !key.includes(".") &&
                      typeof availableParameters[key] === "object" &&
                      availableParameters[key]?.value !== undefined,
                  ) && (
                    <div className="px-2 py-1.5 text-sm font-semibold text-muted-foreground">
                      Workflow Parameters
                    </div>
                  )}
                  {Object.entries(availableParameters)
                    .filter(
                      ([key, value]) =>
                        !key.includes(".") &&
                        typeof value === "object" &&
                        value?.value !== undefined,
                    )
                    .map(([key, value]: [string, any]) => (
                      <SelectItem key={key} value={`{{${key}}}`}>
                        {key} ({value.type}: {String(value.value)})
                      </SelectItem>
                    ))}

                  {/* Simple Webhook Parameters */}
                  {Object.keys(availableParameters).some(
                    (key) =>
                      !key.includes(".") &&
                      typeof availableParameters[key] === "object" &&
                      availableParameters[key]?.type &&
                      availableParameters[key]?.value === undefined,
                  ) && (
                    <div className="px-2 py-1.5 text-sm font-semibold text-muted-foreground">
                      Simple Webhook Parameters
                    </div>
                  )}
                  {Object.entries(availableParameters)
                    .filter(
                      ([key, value]) =>
                        !key.includes(".") &&
                        typeof value === "object" &&
                        value?.type &&
                        value?.value === undefined,
                    )
                    .map(([key, value]: [string, any]) => (
                      <SelectItem key={key} value={`{{${key}}}`}>
                        {key} ({value.type})
                      </SelectItem>
                    ))}

                  {/* Full Webhook Parameters */}
                  {Object.keys(availableParameters).some(
                    (key) => key.includes(".query.") || key.includes(".body."),
                  ) && (
                    <div className="px-2 py-1.5 text-sm font-semibold text-muted-foreground">
                      Full Webhook Parameters
                    </div>
                  )}
                  {Object.entries(availableParameters)
                    .filter(
                      ([key]) =>
                        key.includes(".query.") || key.includes(".body."),
                    )
                    .map(([key, value]: [string, any]) => {
                      const parts = key.split(".");
                      const paramName = parts.pop()!;
                      const source = parts.slice(-2).join(".");
                      return (
                        <SelectItem key={key} value={`{{${key}}}`}>
                          {paramName} ({source}, {value.type})
                        </SelectItem>
                      );
                    })}

                  {/* Node Outputs */}
                  {Object.keys(availableParameters).some(
                    (key) =>
                      !key.includes(".") &&
                      typeof availableParameters[key] === "string" &&
                      availableParameters[key].includes(", "),
                  ) && (
                    <div className="px-2 py-1.5 text-sm font-semibold text-muted-foreground">
                      Node Outputs
                    </div>
                  )}
                  {Object.entries(availableParameters)
                    .filter(
                      ([key, value]) =>
                        !key.includes(".") &&
                        typeof value === "string" &&
                        value.includes(", "),
                    )
                    .map(([nodeId, outputKeys]) =>
                      (outputKeys as string)
                        .split(", ")
                        .map((outputKey: string) => (
                          <SelectItem
                            key={`${nodeId}.${outputKey}`}
                            value={`{{${nodeId}.${outputKey}}}`}
                          >
                            {nodeId}.{outputKey}
                          </SelectItem>
                        )),
                    )
                    .flat()}
                </SelectContent>
              </Select>
            </div>
            {!validation.chatId && (
              <p className="text-sm text-red-500 mt-1">Chat ID is required</p>
            )}
          </div>

          {/* Message */}
          <div>
            <Label htmlFor="message">Message *</Label>
            <div className="space-y-2">
              <Select
                value={
                  formData.message.startsWith("{{") ? formData.message : ""
                }
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, message: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select parameter from webhook or workflow" />
                </SelectTrigger>
                <SelectContent>
                  {/* Workflow Parameters */}
                  {Object.keys(availableParameters).some(
                    (key) =>
                      !key.includes(".") &&
                      typeof availableParameters[key] === "object" &&
                      availableParameters[key]?.value !== undefined,
                  ) && (
                    <div className="px-2 py-1.5 text-sm font-semibold text-muted-foreground">
                      Workflow Parameters
                    </div>
                  )}
                  {Object.entries(availableParameters)
                    .filter(
                      ([key, value]) =>
                        !key.includes(".") &&
                        typeof value === "object" &&
                        value?.value !== undefined,
                    )
                    .map(([key, value]: [string, any]) => (
                      <SelectItem key={key} value={`{{${key}}}`}>
                        {key} ({value.type}: {String(value.value)})
                      </SelectItem>
                    ))}

                  {/* Simple Webhook Parameters */}
                  {Object.keys(availableParameters).some(
                    (key) =>
                      !key.includes(".") &&
                      typeof availableParameters[key] === "object" &&
                      availableParameters[key]?.type &&
                      availableParameters[key]?.value === undefined,
                  ) && (
                    <div className="px-2 py-1.5 text-sm font-semibold text-muted-foreground">
                      Simple Webhook Parameters
                    </div>
                  )}
                  {Object.entries(availableParameters)
                    .filter(
                      ([key, value]) =>
                        !key.includes(".") &&
                        typeof value === "object" &&
                        value?.type &&
                        value?.value === undefined,
                    )
                    .map(([key, value]: [string, any]) => (
                      <SelectItem key={key} value={`{{${key}}}`}>
                        {key} ({value.type})
                      </SelectItem>
                    ))}

                  {/* Full Webhook Parameters */}
                  {Object.keys(availableParameters).some(
                    (key) => key.includes(".query.") || key.includes(".body."),
                  ) && (
                    <div className="px-2 py-1.5 text-sm font-semibold text-muted-foreground">
                      Full Webhook Parameters
                    </div>
                  )}
                  {Object.entries(availableParameters)
                    .filter(
                      ([key]) =>
                        key.includes(".query.") || key.includes(".body."),
                    )
                    .map(([key, value]: [string, any]) => {
                      const parts = key.split(".");
                      const paramName = parts.pop()!;
                      const source = parts.slice(-2).join(".");
                      return (
                        <SelectItem key={key} value={`{{${key}}}`}>
                          {paramName} ({source}, {value.type})
                        </SelectItem>
                      );
                    })}

                  {/* Node Outputs */}
                  {Object.keys(availableParameters).some(
                    (key) =>
                      !key.includes(".") &&
                      typeof availableParameters[key] === "string" &&
                      availableParameters[key].includes(", "),
                  ) && (
                    <div className="px-2 py-1.5 text-sm font-semibold text-muted-foreground">
                      Node Outputs
                    </div>
                  )}
                  {Object.entries(availableParameters)
                    .filter(
                      ([key, value]) =>
                        !key.includes(".") &&
                        typeof value === "string" &&
                        value.includes(", "),
                    )
                    .map(([nodeId, outputKeys]) =>
                      (outputKeys as string)
                        .split(", ")
                        .map((outputKey: string) => (
                          <SelectItem
                            key={`${nodeId}.${outputKey}`}
                            value={`{{${nodeId}.${outputKey}}}`}
                          >
                            {nodeId}.{outputKey}
                          </SelectItem>
                        )),
                    )
                    .flat()}
                </SelectContent>
              </Select>
            </div>
            {!validation.message && (
              <p className="text-sm text-red-500 mt-1">Message is required</p>
            )}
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
