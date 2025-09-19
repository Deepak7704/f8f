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
  queryParameters: Record<string, { type: string; description?: string }>; // Query parameter definitions
  bodyParameters: Record<string, { type: string; description?: string }>; // Body parameter definitions
}

interface WebhookFormValidation {
  method: boolean;
  path: boolean;
  headers?: boolean;
  secret?: boolean;
  parameters?: boolean;
}

interface WebhookDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: Partial<WebhookFormData>;
  onSave: (data: WebhookFormData) => void;
  webhookUrl?: string;
}

const HTTP_METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"] as const;

export function WebhookDialog({
  isOpen,
  onOpenChange,
  initialData,
  onSave,
  webhookUrl,
}: WebhookDialogProps) {
  const [formData, setFormData] = useState<WebhookFormData>({
    method: initialData?.method || "POST",
    path: initialData?.path || "",
    headers: initialData?.headers || {},
    secret: initialData?.secret || "",
    queryParameters: initialData?.queryParameters || {},
    bodyParameters: initialData?.bodyParameters || {},
  });

  const [validation, setValidation] = useState<WebhookFormValidation>({
    method: true,
    path: true,
    headers: true,
    secret: true,
    parameters: true,
  });

  const [newHeaderKey, setNewHeaderKey] = useState("");
  const [newHeaderValue, setNewHeaderValue] = useState("");
  const [newQueryParamKey, setNewQueryParamKey] = useState("");
  const [newQueryParamType, setNewQueryParamType] = useState("string");
  const [newQueryParamDescription, setNewQueryParamDescription] = useState("");
  const [newBodyParamKey, setNewBodyParamKey] = useState("");
  const [newBodyParamType, setNewBodyParamType] = useState("string");
  const [newBodyParamDescription, setNewBodyParamDescription] = useState("");

  const validateForm = (): boolean => {
    const newValidation: WebhookFormValidation = {
      method: !!formData.method,
      path: !!formData.path.trim() && formData.path.startsWith("/"),
      headers: true, // Optional
      secret: true, // Optional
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

  const addQueryParameter = () => {
    if (newQueryParamKey.trim()) {
      setFormData((prev) => ({
        ...prev,
        queryParameters: {
          ...prev.queryParameters,
          [newQueryParamKey.trim()]: {
            type: newQueryParamType,
            description: newQueryParamDescription || undefined,
          },
        },
      }));
      setNewQueryParamKey("");
      setNewQueryParamType("string");
      setNewQueryParamDescription("");
    }
  };

  const removeQueryParameter = (key: string) => {
    setFormData((prev) => {
      const newParams = { ...prev.queryParameters };
      delete newParams[key];
      return { ...prev, queryParameters: newParams };
    });
  };

  const addBodyParameter = () => {
    if (newBodyParamKey.trim()) {
      setFormData((prev) => ({
        ...prev,
        bodyParameters: {
          ...prev.bodyParameters,
          [newBodyParamKey.trim()]: {
            type: newBodyParamType,
            description: newBodyParamDescription || undefined,
          },
        },
      }));
      setNewBodyParamKey("");
      setNewBodyParamType("string");
      setNewBodyParamDescription("");
    }
  };

  const removeBodyParameter = (key: string) => {
    setFormData((prev) => {
      const newParams = { ...prev.bodyParameters };
      delete newParams[key];
      return { ...prev, bodyParameters: newParams };
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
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

          {/* Query Parameters */}
          <div>
            <Label>Query Parameters (Optional)</Label>
            <p className="text-sm text-muted-foreground mb-2">
              Parameters that will be passed in the URL query string
            </p>
            <div className="space-y-2">
              {Object.entries(formData.queryParameters || {}).map(
                ([key, param]) => (
                  <div key={key} className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className="flex items-center gap-1"
                    >
                      {key} ({param.type})
                      {param.description && `: ${param.description}`}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => removeQueryParameter(key)}
                      />
                    </Badge>
                  </div>
                )
              )}
              <div className="grid grid-cols-4 gap-2">
                <Input
                  placeholder="Parameter name"
                  value={newQueryParamKey}
                  onChange={(e) => setNewQueryParamKey(e.target.value)}
                />
                <Select
                  value={newQueryParamType}
                  onValueChange={setNewQueryParamType}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="string">String</SelectItem>
                    <SelectItem value="number">Number</SelectItem>
                    <SelectItem value="boolean">Boolean</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  placeholder="Description (optional)"
                  value={newQueryParamDescription}
                  onChange={(e) => setNewQueryParamDescription(e.target.value)}
                />
                <Button type="button" onClick={addQueryParameter} size="sm">
                  Add
                </Button>
              </div>
            </div>
          </div>

          {/* Body Parameters */}
          <div>
            <Label>Body Parameters (Optional)</Label>
            <p className="text-sm text-muted-foreground mb-2">
              Parameters that will be passed in the request body (for
              POST/PUT/PATCH)
            </p>
            <div className="space-y-2">
              {Object.entries(formData.bodyParameters || {}).map(
                ([key, param]) => (
                  <div key={key} className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className="flex items-center gap-1"
                    >
                      {key} ({param.type})
                      {param.description && `: ${param.description}`}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => removeBodyParameter(key)}
                      />
                    </Badge>
                  </div>
                )
              )}
              <div className="grid grid-cols-4 gap-2">
                <Input
                  placeholder="Parameter name"
                  value={newBodyParamKey}
                  onChange={(e) => setNewBodyParamKey(e.target.value)}
                />
                <Select
                  value={newBodyParamType}
                  onValueChange={setNewBodyParamType}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="string">String</SelectItem>
                    <SelectItem value="number">Number</SelectItem>
                    <SelectItem value="boolean">Boolean</SelectItem>
                    <SelectItem value="object">Object</SelectItem>
                    <SelectItem value="array">Array</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  placeholder="Description (optional)"
                  value={newBodyParamDescription}
                  onChange={(e) => setNewBodyParamDescription(e.target.value)}
                />
                <Button type="button" onClick={addBodyParameter} size="sm">
                  Add
                </Button>
              </div>
            </div>
          </div>

          <div>
            <Label>Expected Request Structure</Label>
            <div className="mt-2 p-4 bg-muted rounded-md">
              <p className="text-sm text-muted-foreground mb-2">
                Your webhook will receive requests with this structure:
              </p>
              <pre className="text-xs bg-background p-2 rounded border overflow-x-auto">
                {JSON.stringify(
                  {
                    method: formData.method,
                    url:
                      webhookUrl ||
                      `${import.meta.env.VITE_SERVER_URL}/api/v1/webhook/execute/{workflowId}${formData.path}${
                        Object.keys(formData.queryParameters).length > 0
                          ? "?" +
                            Object.keys(formData.queryParameters)
                              .map((key) => `${key}=value`)
                              .join("&")
                          : ""
                      }`,
                    headers: {
                      "content-type":
                        formData.method !== "GET"
                          ? "application/json"
                          : undefined,
                      ...(formData.secret && {
                        "x-webhook-secret": "your-secret-here",
                      }),
                      ...formData.headers,
                    },
                    ...(formData.method !== "GET" && {
                      body:
                        Object.keys(formData.bodyParameters).length > 0
                          ? formData.bodyParameters
                          : "Any JSON data",
                    }),
                    ...(Object.keys(formData.queryParameters).length > 0 && {
                      queryParameters: formData.queryParameters,
                    }),
                  },
                  null,
                  2
                )}
              </pre>
              {Object.keys(formData.queryParameters).length > 0 && (
                <div className="mt-2 text-xs text-muted-foreground">
                  <strong>Query Parameters:</strong> Will be available in the
                  URL as{" "}
                  <code>
                    ?
                    {Object.keys(formData.queryParameters)
                      .map((key) => `${key}=value`)
                      .join("&")}
                  </code>
                </div>
              )}
              {Object.keys(formData.bodyParameters).length > 0 &&
                formData.method !== "GET" && (
                  <div className="mt-2 text-xs text-muted-foreground">
                    <strong>Body Parameters:</strong> Will be available in the
                    request body as JSON
                  </div>
                )}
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
