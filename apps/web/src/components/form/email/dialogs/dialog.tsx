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

interface EmailFormData {
  to: string;
  subject: string;
  body: string;
  from?: string;
  cc?: string[];
  bcc?: string[];
  attachments?: string[];
  selectedFields: string[];
}

interface EmailFormValidation {
  to: boolean;
  subject: boolean;
  body: boolean;
  from?: boolean;
  cc?: boolean;
  bcc?: boolean;
  attachments?: boolean;
  selectedFields: boolean;
}

interface EmailDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: Partial<EmailFormData>;
  onSave: (data: EmailFormData) => void;
  availableFields?: string[];
}

export function EmailDialog({
  isOpen,
  onOpenChange,
  initialData,
  onSave,
  availableFields = [],
}: EmailDialogProps) {
  const [formData, setFormData] = useState<EmailFormData>({
    to: initialData?.to || "",
    subject: initialData?.subject || "",
    body: initialData?.body || "",
    from: initialData?.from || "",
    cc: initialData?.cc || [],
    bcc: initialData?.bcc || [],
    attachments: initialData?.attachments || [],
    selectedFields: initialData?.selectedFields || [],
  });

  const [validation, setValidation] = useState<EmailFormValidation>({
    to: true,
    subject: true,
    body: true,
    from: true,
    cc: true,
    bcc: true,
    attachments: true,
    selectedFields: true,
  });

  const [newCc, setNewCc] = useState("");
  const [newBcc, setNewBcc] = useState("");
  const [newAttachment, setNewAttachment] = useState("");

  const validateForm = (): boolean => {
    const newValidation: EmailFormValidation = {
      to:
        !!formData.to.trim() &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.to.trim()),
      subject: !!formData.subject.trim(),
      body: !!formData.body.trim(),
      from: !formData.from || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.from),
      cc: true,
      bcc: true,
      attachments: true,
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
          <DialogTitle>Configure Email Action</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* To and From */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="to">To *</Label>
              <Input
                id="to"
                type="email"
                value={formData.to}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, to: e.target.value }))
                }
                placeholder="recipient@example.com"
              />
              {!validation.to && (
                <p className="text-sm text-red-500 mt-1">
                  Valid email address required
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="from">From (Optional)</Label>
              <Input
                id="from"
                type="email"
                value={formData.from}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, from: e.target.value }))
                }
                placeholder="sender@example.com"
              />
              {!validation.from && (
                <p className="text-sm text-red-500 mt-1">
                  Invalid email format
                </p>
              )}
            </div>
          </div>

          {/* Subject */}
          <div>
            <Label htmlFor="subject">Subject *</Label>
            <Input
              id="subject"
              value={formData.subject}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, subject: e.target.value }))
              }
              placeholder="Email subject"
            />
            {!validation.subject && (
              <p className="text-sm text-red-500 mt-1">Subject is required</p>
            )}
          </div>

          {/* Body */}
          <div>
            <Label htmlFor="body">Body *</Label>
            <textarea
              id="body"
              value={formData.body}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, body: e.target.value }))
              }
              placeholder="Email body content"
              className="w-full px-3 py-2 border border-gray-300 rounded-md min-h-[100px]"
            />
            {!validation.body && (
              <p className="text-sm text-red-500 mt-1">Body is required</p>
            )}
          </div>

          {/* CC */}
          <div>
            <Label>CC (Optional)</Label>
            <div className="space-y-2">
              {formData.cc!.map((email) => (
                <span
                  key={email}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 rounded"
                >
                  {email}
                  <X
                    className="h-3 w-3 cursor-pointer"
                    onClick={() => removeCc(email)}
                  />
                </span>
              ))}
              <div className="flex gap-2">
                <Input
                  type="email"
                  placeholder="cc@example.com"
                  value={newCc}
                  onChange={(e) => setNewCc(e.target.value)}
                />
                <Button type="button" onClick={addCc} size="sm">
                  Add CC
                </Button>
              </div>
            </div>
          </div>

          {/* BCC */}
          <div>
            <Label>BCC (Optional)</Label>
            <div className="space-y-2">
              {formData.bcc!.map((email) => (
                <span
                  key={email}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 rounded"
                >
                  {email}
                  <X
                    className="h-3 w-3 cursor-pointer"
                    onClick={() => removeBcc(email)}
                  />
                </span>
              ))}
              <div className="flex gap-2">
                <Input
                  type="email"
                  placeholder="bcc@example.com"
                  value={newBcc}
                  onChange={(e) => setNewBcc(e.target.value)}
                />
                <Button type="button" onClick={addBcc} size="sm">
                  Add BCC
                </Button>
              </div>
            </div>
          </div>

          {/* Attachments */}
          <div>
            <Label>Attachments (Optional)</Label>
            <div className="space-y-2">
              {formData.attachments!.map((attachment) => (
                <span
                  key={attachment}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-100 rounded"
                >
                  {attachment}
                  <X
                    className="h-3 w-3 cursor-pointer"
                    onClick={() => removeAttachment(attachment)}
                  />
                </span>
              ))}
              <div className="flex gap-2">
                <Input
                  placeholder="attachment.pdf"
                  value={newAttachment}
                  onChange={(e) => setNewAttachment(e.target.value)}
                />
                <Button type="button" onClick={addAttachment} size="sm">
                  Add Attachment
                </Button>
              </div>
            </div>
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
