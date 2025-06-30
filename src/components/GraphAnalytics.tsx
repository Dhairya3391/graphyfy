interface GraphAnalyticsProps {
  data: any;
  onClose: () => void;
}

export function GraphAnalytics({ data, onClose }: GraphAnalyticsProps) {
  // Calculate graph statistics
  const nodeCount = data.nodes.length;
  const edgeCount = data.edges.length;
  const density = nodeCount > 1 ? (2 * edgeCount) / (nodeCount * (nodeCount - 1)) : 0;
  
  // Group analysis
  const groupCounts = data.nodes.reduce((acc: any, node: any) => {
    const group = node.group || 'ungrouped';
    acc[group] = (acc[group] || 0) + 1;
    return acc;
  }, {});
  
  const groups = Object.entries(groupCounts)
    .sort(([,a], [,b]) => (b as number) - (a as number))
    .slice(0, 10);
  
  // Degree distribution
  const degrees = data.nodes.map((node: any) => node.degree || 0);
  const maxDegree = Math.max(...degrees);
  const avgDegree = degrees.reduce((a: number, b: number) => a + b, 0) / degrees.length;
  
  // Centrality analysis
  const centralities = data.nodes.map((node: any) => node.centrality || 0);
  const maxCentrality = Math.max(...centralities);
  const avgCentrality = centralities.reduce((a: number, b: number) => a + b, 0) / centralities.length;
  
  // Top nodes by different metrics
  const topByDegree = [...data.nodes]
    .sort((a: any, b: any) => (b.degree || 0) - (a.degree || 0))
    .slice(0, 5);
    
  const topByCentrality = [...data.nodes]
    .sort((a: any, b: any) => (b.centrality || 0) - (a.centrality || 0))
    .slice(0, 5);
  
  // Edge type analysis
  const edgeTypes = data.edges.reduce((acc: any, edge: any) => {
    const type = edge.type || 'default';
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {});
  
  const formatNumber = (num: number) => {
    if (num < 1000) return num.toFixed(2);
    if (num < 1000000) return (num / 1000).toFixed(1) + 'K';
    return (num / 1000000).toFixed(1) + 'M';
  };

  return (
    <div className="h-full bg-gray-50 overflow-y-auto">
      <div className="p-4 border-b bg-white">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-semibold text-lg text-gray-900">Graph Analytics</h3>
            <p className="text-sm text-gray-600">Network analysis and insights</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-md hover:bg-gray-100"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Overview Statistics */}
        <div>
          <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
            <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            Network Overview
          </h4>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-white rounded-lg border">
              <div className="text-2xl font-bold text-blue-600">{formatNumber(nodeCount)}</div>
              <div className="text-xs text-gray-600">Nodes</div>
            </div>
            <div className="p-3 bg-white rounded-lg border">
              <div className="text-2xl font-bold text-green-600">{formatNumber(edgeCount)}</div>
              <div className="text-xs text-gray-600">Edges</div>
            </div>
            <div className="p-3 bg-white rounded-lg border">
              <div className="text-2xl font-bold text-purple-600">{(density * 100).toFixed(1)}%</div>
              <div className="text-xs text-gray-600">Density</div>
            </div>
            <div className="p-3 bg-white rounded-lg border">
              <div className="text-2xl font-bold text-orange-600">{avgDegree.toFixed(1)}</div>
              <div className="text-xs text-gray-600">Avg Degree</div>
            </div>
          </div>
        </div>

        {/* Group Distribution */}
        <div>
          <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
            <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            Group Distribution
          </h4>
          <div className="space-y-2">
            {groups.map(([group, count], index) => (
              <div key={group} className="flex items-center justify-between p-2 bg-white rounded border">
                <div className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{ 
                      backgroundColor: `hsl(${(index * 137.5) % 360}, 70%, 60%)` 
                    }}
                  ></div>
                  <span className="text-sm font-medium">{group}</span>
                </div>
                <div className="text-sm text-gray-600">
                  {String(count)} ({((count as number / nodeCount) * 100).toFixed(1)}%)
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Nodes by Degree */}
        <div>
          <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
            <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
            Most Connected Nodes
          </h4>
          <div className="space-y-2">
            {topByDegree.map((node: any, index: number) => (
              <div key={node.id} className="flex items-center justify-between p-2 bg-white rounded border">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-red-100 text-red-600 rounded-full flex items-center justify-center text-xs font-bold">
                    {index + 1}
                  </div>
                  <div>
                    <div className="text-sm font-medium">{node.label || node.id}</div>
                    <div className="text-xs text-gray-500">{node.group}</div>
                  </div>
                </div>
                <div className="text-sm font-bold text-red-600">
                  {node.degree || 0}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Nodes by Centrality */}
        <div>
          <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
            <svg className="w-4 h-4 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
            </svg>
            Most Central Nodes
          </h4>
          <div className="space-y-2">
            {topByCentrality.map((node: any, index: number) => (
              <div key={node.id} className="flex items-center justify-between p-2 bg-white rounded border">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center text-xs font-bold">
                    {index + 1}
                  </div>
                  <div>
                    <div className="text-sm font-medium">{node.label || node.id}</div>
                    <div className="text-xs text-gray-500">{node.group}</div>
                  </div>
                </div>
                <div className="text-sm font-bold text-purple-600">
                  {((node.centrality || 0) * 100).toFixed(1)}%
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Edge Types */}
        {Object.keys(edgeTypes).length > 1 && (
          <div>
            <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
              <svg className="w-4 h-4 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
              Edge Types
            </h4>
            <div className="space-y-2">
              {Object.entries(edgeTypes).map(([type, count], index) => (
                <div key={type} className="flex items-center justify-between p-2 bg-white rounded border">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ 
                        backgroundColor: `hsl(${(index * 137.5) % 360}, 70%, 60%)` 
                      }}
                    ></div>
                    <span className="text-sm font-medium capitalize">{type}</span>
                  </div>
                  <div className="text-sm text-gray-600">
                    {String(count)} ({((count as number / edgeCount) * 100).toFixed(1)}%)
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Network Health */}
        <div>
          <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
            <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Network Health
          </h4>
          <div className="space-y-2 text-sm">
            <div className="p-3 bg-white rounded border">
              <div className="flex justify-between items-center">
                <span>Connectivity</span>
                <span className={`font-medium ${density > 0.1 ? 'text-green-600' : density > 0.05 ? 'text-yellow-600' : 'text-red-600'}`}>
                  {density > 0.1 ? 'High' : density > 0.05 ? 'Medium' : 'Low'}
                </span>
              </div>
            </div>
            <div className="p-3 bg-white rounded border">
              <div className="flex justify-between items-center">
                <span>Distribution</span>
                <span className={`font-medium ${maxDegree / avgDegree < 5 ? 'text-green-600' : 'text-yellow-600'}`}>
                  {maxDegree / avgDegree < 5 ? 'Balanced' : 'Skewed'}
                </span>
              </div>
            </div>
            <div className="p-3 bg-white rounded border">
              <div className="flex justify-between items-center">
                <span>Clustering</span>
                <span className="font-medium text-blue-600">
                  {(centralities.reduce((a: number, b: number) => a + b, 0) / centralities.length * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
