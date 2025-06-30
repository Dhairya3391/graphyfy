import { useState } from "react";

interface GraphControlsProps {
  onLayoutChange: (layout: string) => void;
  onFilterChange: (filter: string) => void;
  onExport: () => void;
  nodeCount: number;
  edgeCount: number;
  onAnalyze?: () => void;
}

export function GraphControls({ 
  onLayoutChange, 
  onFilterChange, 
  onExport, 
  nodeCount, 
  edgeCount,
  onAnalyze
}: GraphControlsProps) {
  const [layout, setLayout] = useState("force");
  const [filter, setFilter] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleLayoutChange = (newLayout: string) => {
    setLayout(newLayout);
    onLayoutChange(newLayout);
  };

  const handleFilterChange = (newFilter: string) => {
    setFilter(newFilter);
    onFilterChange(newFilter);
  };

  const layouts = [
    { value: "force", label: "Force-Directed", icon: "⚡", description: "Physics-based natural layout", color: "from-blue-500 to-cyan-500" },
    { value: "hierarchical", label: "Hierarchical", icon: "🌳", description: "Tree-like structure", color: "from-green-500 to-emerald-500" },
    { value: "circular", label: "Circular", icon: "⭕", description: "Concentric circles by importance", color: "from-purple-500 to-pink-500" },
    { value: "cluster", label: "Clustered", icon: "🔗", description: "Groups by connections", color: "from-orange-500 to-red-500" },
    { value: "grid", label: "Grid", icon: "⚏", description: "Organized grid layout", color: "from-indigo-500 to-purple-500" }
  ];

  const currentLayout = layouts.find(l => l.value === layout);

  return (
    <div className="bg-white/90 backdrop-blur-sm">
      {/* Main Controls */}
      <div className="p-6 space-y-6">
        <div className="flex flex-wrap gap-6 items-center">
          <div className="flex items-center gap-3">
            <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
              </svg>
              Layout:
            </label>
            <div className="relative">
              <select
                value={layout}
                onChange={(e) => handleLayoutChange(e.target.value)}
                className="appearance-none pl-4 pr-10 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm hover:shadow-md transition-all cursor-pointer min-w-48"
              >
                {layouts.map(l => (
                  <option key={l.value} value={l.value}>
                    {l.icon} {l.label}
                  </option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
            {currentLayout && (
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-slate-50 to-blue-50 rounded-lg border border-slate-200">
                <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${currentLayout.color}`}></div>
                <span className="text-xs text-slate-600">{currentLayout.description}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              Filter:
            </label>
            <div className="relative">
              <input
                type="text"
                value={filter}
                onChange={(e) => handleFilterChange(e.target.value)}
                placeholder="Search nodes, groups, labels..."
                className="pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white shadow-sm hover:shadow-md transition-all w-64"
              />
              <svg className="absolute left-3 top-3 h-4 w-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              {filter && (
                <button
                  onClick={() => handleFilterChange("")}
                  className="absolute right-3 top-3 h-4 w-4 text-slate-400 hover:text-slate-600"
                >
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>

          <div className="flex gap-3 ml-auto">
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl transition-all duration-200 ${
                showAdvanced 
                  ? 'bg-slate-600 text-white shadow-lg shadow-slate-600/25' 
                  : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200 hover:shadow-md'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
              </svg>
              Advanced
            </button>

            {onAnalyze && (
              <button
                onClick={onAnalyze}
                className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-sm font-medium rounded-xl hover:from-purple-700 hover:to-indigo-700 transition-all shadow-lg shadow-purple-600/25 hover:shadow-xl hover:shadow-purple-600/40"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Analytics
              </button>
            )}

            <button
              onClick={onExport}
              className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 text-white text-sm font-medium rounded-xl hover:from-blue-700 hover:to-cyan-700 transition-all shadow-lg shadow-blue-600/25 hover:shadow-xl hover:shadow-blue-600/40"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Export
            </button>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="flex items-center justify-between">
          <div className="flex gap-6 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full"></div>
              <span className="text-slate-600">
                <span className="font-semibold text-slate-800">{nodeCount.toLocaleString()}</span> nodes
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full"></div>
              <span className="text-slate-600">
                <span className="font-semibold text-slate-800">{edgeCount.toLocaleString()}</span> edges
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"></div>
              <span className="text-slate-600">
                <span className="font-semibold text-slate-800">{((edgeCount / Math.max(nodeCount * (nodeCount - 1) / 2, 1)) * 100).toFixed(1)}%</span> density
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Advanced Settings */}
      {showAdvanced && (
        <div className="border-t border-slate-200 bg-gradient-to-r from-slate-50 to-blue-50 p-6">
          <h4 className="text-sm font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Advanced Visualization Settings
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white/70 p-4 rounded-xl border border-white/50">
              <label className="block text-sm font-medium text-slate-700 mb-2">Node Size</label>
              <select className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                <option>By Connections</option>
                <option>By Importance</option>
                <option>Uniform</option>
              </select>
            </div>
            <div className="bg-white/70 p-4 rounded-xl border border-white/50">
              <label className="block text-sm font-medium text-slate-700 mb-2">Edge Thickness</label>
              <select className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                <option>By Weight</option>
                <option>Uniform</option>
              </select>
            </div>
            <div className="bg-white/70 p-4 rounded-xl border border-white/50">
              <label className="block text-sm font-medium text-slate-700 mb-2">Color Scheme</label>
              <select className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                <option>By Group</option>
                <option>By Centrality</option>
                <option>Rainbow</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Controls Help */}
      <div className="border-t border-slate-200 bg-gradient-to-r from-slate-50 to-indigo-50 px-6 py-3">
        <div className="flex flex-wrap gap-6 text-xs text-slate-600">
          <span className="flex items-center gap-2">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
            </svg>
            <strong>Mouse:</strong> Left drag = rotate • Right drag = pan • Scroll = zoom
          </span>
          <span className="flex items-center gap-2">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            <strong>Interact:</strong> Click nodes to select • Double-click to focus
          </span>
        </div>
      </div>
    </div>
  );
}
