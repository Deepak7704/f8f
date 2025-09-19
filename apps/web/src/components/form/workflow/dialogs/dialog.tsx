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
import { X } from "lucide-react";

interface WorkflowFormData {
  title: string;
  enabled: boolean;
  description?: string;
  tags?: string[];
  parameters?: Record<string, any>;
}

interface WorkflowFormValidation {
  title: boolean;
  enabled: boolean;
  description?: boolean;
  tags?: boolean;
  parameters?: boolean;
}

interface WorkflowDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: Partial<WorkflowFormData>;
  onSave: (data: WorkflowFormData) => void;
}

export function WorkflowDialog({
  isOpen,
  onOpenChange,
  initialData,
  onSave,
}: WorkflowDialogProps) {
  const [formData, setFormData] = useState<WorkflowFormData>({
    title: initialData?.title || "My Workflow",
    enabled: initialData?.enabled ?? true,
    description: initialData?.description || "",
    tags: initialData?.tags || [],
    parameters: initialData?.parameters || {},
  });

  const [validation, setValidation] = useState<WorkflowFormValidation>({
    title: true,
    enabled: true,
    description: true,
    tags: true,
    parameters: true,
  });

  const [newTag, setNewTag] = useState("");
  const [newParamKey, setNewParamKey] = useState("");
  const [newParamValue, setNewParamValue] = useState("");

  const validateForm = (): boolean => {
    const newValidation: WorkflowFormValidation = {
      title: !!formData.title.trim(),
      enabled: true, // Always valid
      description: true, // Optional
      tags: true, // Optional
      parameters: Object.keys(formData.parameters || {}).length > 0,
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

  const addTag = () => {
    if (newTag.trim() && !formData.tags!.includes(newTag.trim())) {
      setFormData((prev) => ({
        ...prev,
        tags: [...(prev.tags || []), newTag.trim()],
      }));
      setNewTag("");
    }
  };

  const removeTag = (tag: string) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags!.filter((t) => t !== tag),
    }));
  };

  const addParameter = () => {
    if (newParamKey.trim() && newParamValue.trim()) {
      setFormData((prev) => ({
        ...prev,
        parameters: {
          ...prev.parameters,
          [newParamKey.trim()]: newParamValue.trim(),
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

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Configure Workflow</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Title */}
          <div>
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, title: e.target.value }))
              }
              placeholder="My Workflow"
            />
            {!validation.title && (
              <p className="text-sm text-red-500 mt-1">Title is required</p>
            )}
          </div>

          {/* Enabled */}
          <div className="flex items-center space-x-2">
            <Checkbox
              id="enabled"
              checked={formData.enabled}
              onCheckedChange={(checked) =>
                setFormData((prev) => ({ ...prev, enabled: !!checked }))
              }
            />
            <Label htmlFor="enabled">Enabled</Label>
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="description">Description (Optional)</Label>
            <Input
              id="description"
              value={formData.description}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              placeholder="Brief description of the workflow"
            />
          </div>

          {/* Tags */}
          <div>
            <Label>Tags (Optional)</Label>
            <div className="space-y-2">
              {formData.tags!.map((tag) => (
                <div key={tag} className="flex items-center gap-2">
                  <Badge variant="outline" className="flex items-center gap-1">
                    {tag}
                    <X
                      className="h-3 w-3 cursor-pointer"
                      onClick={() => removeTag(tag)}
                    />
                  </Badge>
                </div>
              ))}
              <div className="flex gap-2">
                <Input
                  placeholder="Add tag"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && addTag()}
                />
                <Button type="button" onClick={addTag} size="sm">
                  Add
                </Button>
              </div>
            </div>
          </div>

          {/* Parameters */}
          <div>
            <Label>Parameters</Label>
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
                  placeholder="Parameter key"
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
              {!validation.parameters && (
                <p className="text-sm text-red-500 mt-1">
                  At least one parameter is required
                </p>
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
