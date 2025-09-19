import { useState } from "react";
import React from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { X } from "lucide-react";

interface EmailFormData {
  to: string;
  subject: string;
  body: string;
  from?: string;
  cc?: string[];
  bcc?: string[];
  attachments?: string[];
}

interface EmailFormValidation {
  to: boolean;
  subject: boolean;
  body: boolean;
  from?: boolean;
  cc?: boolean;
  bcc?: boolean;
  attachments?: boolean;
}

interface EmailDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: Partial<EmailFormData>;
  onSave: (data: EmailFormData) => void;
  availableParameters?: Record<string, any>;
}

export function EmailDialog({
  isOpen,
  onOpenChange,
  initialData,
  onSave,
  availableParameters = {},
}: EmailDialogProps) {
  const [formData, setFormData] = useState<EmailFormData>({
    to: initialData?.to || "",
    subject: initialData?.subject || "",
    body: initialData?.body || "",
    from: initialData?.from || "",
    cc: initialData?.cc || [],
    bcc: initialData?.bcc || [],
    attachments: initialData?.attachments || [],
  });

  const [validation, setValidation] = useState<EmailFormValidation>({
    to: true,
    subject: true,
    body: true,
    from: true,
    cc: true,
    bcc: true,
    attachments: true,
  });

  const [newCc, setNewCc] = useState("");
  const [newBcc, setNewBcc] = useState("");
  const [newAttachment, setNewAttachment] = useState("");

  const validateForm = (): boolean => {
    const newValidation: EmailFormValidation = {
      to:
        !!formData.to.trim() &&
        ((formData.to.trim().startsWith("{{") &&
          formData.to.trim().endsWith("}}")) ||
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.to.trim())),
      subject: !!formData.subject.trim(),
      body: !!formData.body.trim(),
      from:
        !formData.from ||
        (formData.from.startsWith("{{") && formData.from.endsWith("}}")) ||
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.from),
      cc: true,
      bcc: true,
      attachments: true,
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

  const addCc = () => {
    if (newCc.trim() && !formData.cc!.includes(newCc.trim())) {
      setFormData((prev) => ({
        ...prev,
        cc: [...(prev.cc || []), newCc.trim()],
      }));
      setNewCc("");
    }
  };

  const removeCc = (email: string) => {
    setFormData((prev) => ({
      ...prev,
      cc: prev.cc!.filter((e) => e !== email),
    }));
  };

  const addBcc = () => {
    if (newBcc.trim() && !formData.bcc!.includes(newBcc.trim())) {
      setFormData((prev) => ({
        ...prev,
        bcc: [...(prev.bcc || []), newBcc.trim()],
      }));
      setNewBcc("");
    }
  };

  const removeBcc = (email: string) => {
    setFormData((prev) => ({
      ...prev,
      bcc: prev.bcc!.filter((e) => e !== email),
    }));
  };

  const addAttachment = () => {
    if (
      newAttachment.trim() &&
      !formData.attachments!.includes(newAttachment.trim())
    ) {
      setFormData((prev) => ({
        ...prev,
        attachments: [...(prev.attachments || []), newAttachment.trim()],
      }));
      setNewAttachment("");
    }
  };

  const removeAttachment = (attachment: string) => {
    setFormData((prev) => ({
      ...prev,
      attachments: prev.attachments!.filter((a) => a !== attachment),
    }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Configure Email Action</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div>
            <Label htmlFor="to">To *</Label>
            <div className="space-y-2">
              <Select
                value={formData.to.startsWith("{{") ? formData.to : ""}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, to: value }))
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
            {!validation.to && (
              <p className="text-sm text-red-500 mt-1">
                Valid email address required
              </p>
            )}
          </div>

          {/* Subject */}
          <div>
            <Label htmlFor="subject">Subject *</Label>
            <div className="space-y-2">
              <Select
                value={
                  formData.subject.startsWith("{{") ? formData.subject : ""
                }
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, subject: value }))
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
            {!validation.subject && (
              <p className="text-sm text-red-500 mt-1">Subject is required</p>
            )}
          </div>

          {/* Body */}
          <div>
            <Label htmlFor="body">Body *</Label>
            <div className="space-y-2">
              <Select
                value={formData.body.startsWith("{{") ? formData.body : ""}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, body: value }))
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
            {!validation.body && (
              <p className="text-sm text-red-500 mt-1">Body is required</p>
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
