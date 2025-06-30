interface NodeDetailsProps {
  node: any;
  onClose: () => void;
  graphData?: any;
}

export function NodeDetails({ node, onClose, graphData }: NodeDetailsProps) {
  const excludeKeys = ['id', 'label', 'x', 'y', 'z', 'vx', 'vy', 'vz'];
  
  const nodeProperties = Object.entries(node)
    .filter(([key]) => !excludeKeys.includes(key))
    .filter(([, value]) => value !== null && value !== undefined && value !== '');

  // Calculate connected nodes
  const connectedNodes = graphData ? graphData.edges
    .filter((edge: any) => edge.source === node.id || edge.target === node.id)
    .map((edge: any) => {
      const connectedId = edge.source === node.id ? edge.target : edge.source;
      const connectedNode = graphData.nodes.find((n: any) => n.id === connectedId);
      return { ...connectedNode, edgeWeight: edge.weight || 1, edgeType: edge.type || 'default' };
    })
    .sort((a: any, b: any) => b.edgeWeight - a.edgeWeight) : [];

  const getMetricColor = (value: number, max: number) => {
    const intensity = value / max;
    if (intensity > 0.7) return 'text-green-600 bg-green-50';
    if (intensity > 0.4) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  const maxDegree = graphData ? Math.max(...graphData.nodes.map((n: any) => n.degree || 0)) : 1;
  const maxCentrality = graphData ? Math.max(...graphData.nodes.map((n: any) => n.centrality || 0)) : 1;

  return (
    <div className="h-full bg-gray-50 overflow-y-auto">
      <div className="p-4 border-b bg-white">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-semibold text-lg text-gray-900">{node.label || node.id}</h3>
            <p className="text-sm text-gray-600">Node Analysis</p>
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
        {/* Basic Information */}
        <div>
          <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
            <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Basic Information
          </h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between items-center p-2 bg-white rounded border">
              <span className="text-gray-600">ID:</span>
              <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">{node.id}</span>
            </div>
            {node.label && (
              <div className="flex justify-between items-center p-2 bg-white rounded border">
                <span className="text-gray-600">Label:</span>
                <span className="font-medium">{node.label}</span>
              </div>
            )}
            {node.group && (
              <div className="flex justify-between items-center p-2 bg-white rounded border">
                <span className="text-gray-600">Group:</span>
                <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium">
                  {node.group}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Network Metrics */}
        <div>
          <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
            <svg className="w-4 h-4 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            Network Metrics
          </h4>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className={`p-3 rounded-lg border ${getMetricColor(node.degree || 0, maxDegree)}`}>
              <div className="font-medium">{node.degree || 0}</div>
              <div className="text-xs opacity-75">Degree</div>
            </div>
            <div className={`p-3 rounded-lg border ${getMetricColor(node.centrality || 0, maxCentrality)}`}>
              <div className="font-medium">{((node.centrality || 0) * 100).toFixed(1)}%</div>
              <div className="text-xs opacity-75">Centrality</div>
            </div>
            <div className="p-3 bg-white rounded-lg border">
              <div className="font-medium">{((node.clustering || 0) * 100).toFixed(1)}%</div>
              <div className="text-xs text-gray-600">Clustering</div>
            </div>
            <div className="p-3 bg-white rounded-lg border">
              <div className="font-medium">{(node.importance || 0).toFixed(2)}</div>
              <div className="text-xs text-gray-600">Importance</div>
            </div>
          </div>
        </div>

        {/* Connected Nodes */}
        {connectedNodes.length > 0 && (
          <div>
            <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
              <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
              Connected Nodes ({connectedNodes.length})
            </h4>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {connectedNodes.slice(0, 10).map((connectedNode: any, index: number) => (
                <div key={index} className="p-2 bg-white rounded border text-sm">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">
                        {connectedNode.label || connectedNode.id}
                      </div>
                      {connectedNode.group && (
                        <div className="text-xs text-gray-500 mt-1">
                          {connectedNode.group}
                        </div>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-medium text-blue-600">
                        Weight: {connectedNode.edgeWeight}
                      </div>
                      <div className="text-xs text-gray-500">
                        {connectedNode.edgeType}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {connectedNodes.length > 10 && (
                <div className="text-xs text-gray-500 text-center py-2">
                  ... and {connectedNodes.length - 10} more connections
                </div>
              )}
            </div>
          </div>
        )}

        {/* Additional Properties */}
        {nodeProperties.length > 0 && (
          <div>
            <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
              <svg className="w-4 h-4 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
              Properties
            </h4>
            <div className="space-y-2">
              {nodeProperties.map(([key, value]) => (
                <div key={key} className="p-2 bg-white rounded border text-sm">
                  <div className="flex justify-between items-start">
                    <span className="text-gray-600 capitalize font-medium">
                      {key.replace(/([A-Z])/g, ' $1').trim()}:
                    </span>
                    <span className="text-right max-w-32 break-words font-mono text-xs">
                      {typeof value === 'object' ? 
                        JSON.stringify(value) : 
                        String(value)
                      }
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div>
          <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
            <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
            </svg>
            Actions
          </h4>
          <div className="space-y-2">
            <button
              onClick={() => {
                navigator.clipboard.writeText(JSON.stringify(node, null, 2));
              }}
              className="w-full px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-md transition-colors flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              Copy Node Data
            </button>
            <button
              onClick={() => {
                const nodeData = JSON.stringify(node, null, 2);
                const blob = new Blob([nodeData], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `node_${node.id}.json`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(url);
              }}
              className="w-full px-3 py-2 text-sm bg-blue-100 hover:bg-blue-200 text-blue-800 rounded-md transition-colors flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Export Node
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
