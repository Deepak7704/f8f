import { Handle, Position } from "@xyflow/react";

const baseNodeClasses =
  "relative border-2 border-gray-600 rounded-xs px-10 py-4 flex items-center";
const labelClasses = "text-xs font-medium";

export function PixelNode({ data }: { data: { label: string } }) {
  return (
    <div className={`${baseNodeClasses}`}>
      <div className={`${labelClasses} text-gray-700`}>{data.label}</div>
      <Handle
        type="target"
        position={Position.Left}
        className="-left-1 -translate-y-1/2 absolute top-1/2 h-2 w-2 border bg-gray-400"
      />
      <Handle
        type="source"
        position={Position.Right}
        className="-right-1 -translate-y-1/2 absolute top-1/2 h-2 w-2 border bg-gray-400"
      />
    </div>
  );
}

export function InputPixelNode({ data }: { data: { label: string } }) {
  return (
    <div className={`${baseNodeClasses}`}>
      <div className={`${labelClasses}`}>{data.label}</div>
      <Handle
        type="source"
        position={Position.Right}
        className="-right-1 -translate-y-1/2 absolute top-1/2 h-2 w-2 border border-white bg-blue-500"
      />
    </div>
  );
}

export function OutputPixelNode({ data }: { data: { label: string } }) {
  return (
    <div className={`${baseNodeClasses}`}>
      <div className={`${labelClasses}`}>{data.label}</div>
      <Handle
        type="target"
        position={Position.Left}
        className="-left-1 -translate-y-1/2 absolute top-1/2 h-2 w-2 border border-white bg-red-500"
      />
    </div>
  );
}

export function ProcessPixelNode({ data }: { data: { label: string } }) {
  return (
    <div className={`${baseNodeClasses}`}>
      <div className={`${labelClasses}`}>{data.label}</div>
      <Handle
        type="target"
        position={Position.Left}
        className="-left-1 -translate-y-1/2 absolute top-1/2 h-2 w-2 border border-white bg-purple-500"
      />
      <Handle
        type="source"
        position={Position.Right}
        className="-right-1 -translate-y-1/2 absolute top-1/2 h-2 w-2 border border-white bg-purple-500"
      />
    </div>
  );
}
