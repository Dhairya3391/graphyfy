import { useState } from "react";

interface GraphControlsProps {
  onLayoutChange: (layout: string) => void;
  nodeCount: number;
  edgeCount: number;
  onSearch: (term: string) => void;
}

export function GraphControls({ 
  onLayoutChange, 
  nodeCount, 
  edgeCount,
  onSearch
}: GraphControlsProps) {
  const [layout, setLayout] = useState("force");
  const [searchTerm, setSearchTerm] = useState("");

  const handleLayoutChange = (newLayout: string) => {
    setLayout(newLayout);
    onLayoutChange(newLayout);
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    onSearch(value);
  };

  const layouts = [
    { value: "force", label: "Force" },
    { value: "circular", label: "Circular" },
    { value: "grid", label: "Grid" }
  ];

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="flex flex-col gap-2">
        <label className="text-sm text-gray-600">Search nodes</label>
        <input
          type="text"
          placeholder="Search by ID or label..."
          value={searchTerm}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="input-minimal"
        />
      </div>

      {/* Layout selector */}
      <div className="flex flex-col gap-2">
        <label className="text-sm text-gray-600">Layout Algorithm</label>
        <div className="flex gap-1">
          {layouts.map(layoutOption => (
            <button
              key={layoutOption.value}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleLayoutChange(layoutOption.value);
              }}
              className={`px-3 py-1.5 text-sm rounded transition-colors min-w-0 flex-1 font-medium ${
                layout === layoutOption.value
                  ? "bg-black text-white shadow-sm"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200 hover:text-black"
              }`}
            >
              {layoutOption.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="text-xs text-gray-500 flex gap-4 pt-2 border-t border-gray-200">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 bg-gray-400 rounded-full"></span>
          {nodeCount.toLocaleString()} nodes
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 bg-gray-300 rounded-full"></span>
          {edgeCount.toLocaleString()} edges
        </span>
      </div>
    </div>
  );
}
