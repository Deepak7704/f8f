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
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { X } from "lucide-react";

interface WebhookFormData {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  path: string;
  headers?: Record<string, string>;
  secret?: string;
  selectedFields: string[];
  parameters: Record<string, any>;
}

interface WebhookFormValidation {
  method: boolean;
  path: boolean;
  headers?: boolean;
  secret?: boolean;
  selectedFields: boolean;
  parameters?: boolean;
}

interface WebhookDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: Partial<WebhookFormData>;
  onSave: (data: WebhookFormData) => void;
  availableFields?: string[]; // Fields available from previous nodes
}

const HTTP_METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"] as const;

export function WebhookDialog({
  isOpen,
  onOpenChange,
  initialData,
  onSave,
  availableFields = [],
}: WebhookDialogProps) {
  const [formData, setFormData] = useState<WebhookFormData>({
    method: initialData?.method || "POST",
    path: initialData?.path || "",
    headers: initialData?.headers || {},
    secret: initialData?.secret || "",
    selectedFields: initialData?.selectedFields || [],
    parameters: initialData?.parameters || {},
  });

  const [validation, setValidation] = useState<WebhookFormValidation>({
    method: true,
    path: true,
    headers: true,
    secret: true,
    selectedFields: true,
    parameters: true,
  });

  const [newHeaderKey, setNewHeaderKey] = useState("");
  const [newHeaderValue, setNewHeaderValue] = useState("");
  const [newParamKey, setNewParamKey] = useState("");
  const [newParamValue, setNewParamValue] = useState("");

  const validateForm = (): boolean => {
    const newValidation: WebhookFormValidation = {
      method: !!formData.method,
      path: !!formData.path.trim() && formData.path.startsWith("/"),
      headers: true, // Optional
      secret: true, // Optional
      selectedFields: formData.selectedFields.length > 0,
      parameters: true, // Optional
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

  const addHeader = () => {
    if (newHeaderKey.trim() && newHeaderValue.trim()) {
      setFormData((prev) => ({
        ...prev,
        headers: {
          ...prev.headers,
          [newHeaderKey.trim()]: newHeaderValue.trim(),
        },
      }));
      setNewHeaderKey("");
      setNewHeaderValue("");
    }
  };

  const removeHeader = (key: string) => {
    setFormData((prev) => {
      const newHeaders = { ...prev.headers };
      delete newHeaders[key];
      return { ...prev, headers: newHeaders };
    });
  };

  const addParameter = () => {
    if (newParamKey.trim()) {
      setFormData((prev) => ({
        ...prev,
        parameters: {
          ...prev.parameters,
          [newParamKey.trim()]: newParamValue || null,
        },
      }));
      setNewParamKey("");
      setNewParamValue("");
    }
  };

  const removeParameter = (key: string) => {
    setFormData((prev) => {
      const newParams = { ...prev.parameters };
      delete newParams[key];
      return { ...prev, parameters: newParams };
    });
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
          <DialogTitle>Configure Webhook Trigger</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Method and Path */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="method">HTTP Method</Label>
              <Select
                value={formData.method}
                onValueChange={(value: typeof formData.method) =>
                  setFormData((prev) => ({ ...prev, method: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {HTTP_METHODS.map((method) => (
                    <SelectItem key={method} value={method}>
                      {method}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {!validation.method && (
                <p className="text-sm text-red-500 mt-1">Method is required</p>
              )}
            </div>

            <div>
              <Label htmlFor="path">Path</Label>
              <Input
                id="path"
                value={formData.path}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, path: e.target.value }))
                }
                placeholder="/webhook"
              />
              {!validation.path && (
                <p className="text-sm text-red-500 mt-1">
                  Path must start with /
                </p>
              )}
            </div>
          </div>

          {/* Secret */}
          <div>
            <Label htmlFor="secret">Secret (Optional)</Label>
            <Input
              id="secret"
              type="password"
              value={formData.secret}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, secret: e.target.value }))
              }
              placeholder="Webhook secret for verification"
            />
          </div>

          {/* Headers */}
          <div>
            <Label>Headers (Optional)</Label>
            <div className="space-y-2">
              {Object.entries(formData.headers || {}).map(([key, value]) => (
                <div key={key} className="flex items-center gap-2">
                  <Badge
                    variant="secondary"
                    className="flex items-center gap-1"
                  >
                    {key}: {value}
                    <X
                      className="h-3 w-3 cursor-pointer"
                      onClick={() => removeHeader(key)}
                    />
                  </Badge>
                </div>
              ))}
              <div className="flex gap-2">
                <Input
                  placeholder="Header name"
                  value={newHeaderKey}
                  onChange={(e) => setNewHeaderKey(e.target.value)}
                />
                <Input
                  placeholder="Header value"
                  value={newHeaderValue}
                  onChange={(e) => setNewHeaderValue(e.target.value)}
                />
                <Button type="button" onClick={addHeader} size="sm">
                  Add
                </Button>
              </div>
            </div>
          </div>

          {/* Selected Fields */}
          <div>
            <Label>Fields to Extract from Request</Label>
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

          {/* Parameters */}
          <div>
            <Label>Parameters (Optional)</Label>
            <div className="space-y-2">
              {Object.entries(formData.parameters || {}).map(([key, value]) => (
                <div key={key} className="flex items-center gap-2">
                  <Badge variant="outline" className="flex items-center gap-1">
                    {key}: {String(value)}
                    <X
                      className="h-3 w-3 cursor-pointer"
                      onClick={() => removeParameter(key)}
                    />
                  </Badge>
                </div>
              ))}
              <div className="flex gap-2">
                <Input
                  placeholder="Parameter name"
                  value={newParamKey}
                  onChange={(e) => setNewParamKey(e.target.value)}
                />
                <Input
                  placeholder="Parameter value"
                  value={newParamValue}
                  onChange={(e) => setNewParamValue(e.target.value)}
                />
                <Button type="button" onClick={addParameter} size="sm">
                  Add
                </Button>
              </div>
            </div>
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
