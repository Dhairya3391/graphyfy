import React from "react";

interface NodeDetailsProps {
  node: any;
  onClose: () => void;
}

export function NodeDetails({ node, onClose }: NodeDetailsProps) {
  const excludeKeys = ['id', 'label', 'x', 'y', 'z', 'vx', 'vy', 'vz'];
  
  const nodeProperties = Object.entries(node)
    .filter(([key]) => !excludeKeys.includes(key))
    .filter(([, value]) => value !== null && value !== undefined && value !== '');

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="font-medium text-black">Node Details</h3>
          <button
            onClick={onClose}
            className="w-6 h-6 flex items-center justify-center text-gray-400 hover:text-black transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Basic info */}
        <div className="space-y-3">
          <div>
            <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Node ID</div>
            <div className="text-sm font-mono text-black bg-gray-50 px-3 py-2 rounded border">
              {node.id}
            </div>
          </div>

          {node.label && (
            <div>
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Label</div>
              <div className="text-sm text-black font-medium">{node.label}</div>
            </div>
          )}

          {node.group && (
            <div>
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Group</div>
              <div className="text-sm text-black">{node.group}</div>
            </div>
          )}
        </div>

        {/* Properties */}
        {nodeProperties.length > 0 && (
          <div>
            <div className="text-sm text-gray-600 mb-2">Properties</div>
            <div className="space-y-2">
              {nodeProperties.map(([key, value]) => (
                <div key={key}>
                  <div className="text-xs text-gray-500 mb-0.5">{key}</div>
                  <div className="text-sm text-black">{String(value)}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
