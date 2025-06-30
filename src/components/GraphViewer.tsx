import { useState, useEffect } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Graph3D } from "./Graph3D";
import { GraphControls } from "./GraphControls";
import { NodeDetails } from "./NodeDetails";
import { Id } from "../../convex/_generated/dataModel";

interface GraphViewerProps {
  datasetId: Id<"datasets">;
}

export function GraphViewer({ datasetId }: GraphViewerProps) {
  const dataset = useQuery(api.datasets.getDataset, { datasetId });
  const [graphData, setGraphData] = useState<any>(null);
  const [filteredData, setFilteredData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedNode, setSelectedNode] = useState<any>(null);
  const [layoutType, setLayoutType] = useState("force");
  const [searchTerm, setSearchTerm] = useState("");
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (dataset) {
      try {
        setLoading(true);
        const data = JSON.parse(dataset.data);
        
        if (!data.nodes || !Array.isArray(data.nodes)) {
          throw new Error("Invalid data format: missing nodes array");
        }
        
        if (!data.edges) {
          data.edges = [];
        }
        
        setGraphData(data);
        setFilteredData(data);
        setError(null);
      } catch (err) {
        console.error("Error parsing dataset:", err);
        setError("Failed to parse dataset");
      } finally {
        setLoading(false);
      }
    }
  }, [dataset]);

  useEffect(() => {
    if (!graphData) return;

    let filtered = { ...graphData };

    if (searchTerm) {
      const filteredNodes = graphData.nodes.filter((node: any) =>
        node.label?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        node.id?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      
      const nodeIds = new Set(filteredNodes.map((n: any) => n.id));
      const filteredEdges = graphData.edges.filter((edge: any) =>
        nodeIds.has(edge.source) && nodeIds.has(edge.target)
      );
      
      filtered = { nodes: filteredNodes, edges: filteredEdges };
    }

    setFilteredData(filtered);
  }, [graphData, searchTerm]);

  const handleNodeClick = (nodeId: string) => {
    const node = filteredData?.nodes.find((n: any) => n.id === nodeId);
    setSelectedNode(node);
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen]);

  if (loading) {
    return (
      <div className="w-full h-96 flex items-center justify-center">
        <div className="text-center">
          <div className="w-6 h-6 border-2 border-black border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          <p className="text-sm text-gray-600">Loading graph...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full h-96 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-gray-100 rounded-lg mx-auto mb-4 flex items-center justify-center">
            <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.314 15.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 className="font-medium text-black mb-1">Error loading data</h3>
          <p className="text-sm text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  if (!filteredData || !filteredData.nodes.length) {
    return (
      <div className="w-full h-96 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-gray-100 rounded-lg mx-auto mb-4 flex items-center justify-center">
            <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
          </div>
          <h3 className="font-medium text-black mb-1">No data available</h3>
          <p className="text-sm text-gray-600">The dataset contains no nodes to display</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`h-full flex flex-col ${isFullscreen ? 'fixed inset-0 z-50 bg-white' : ''}`}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200 bg-white">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-medium text-black">{dataset?.name}</h2>
          <div className="flex items-center gap-4">
            <div className="text-sm text-gray-500">
              {filteredData.nodes.length} nodes, {filteredData.edges.length} edges
            </div>
            <button
              onClick={toggleFullscreen}
              className="p-2 text-gray-400 hover:text-black hover:bg-gray-100 rounded transition-colors"
              title={isFullscreen ? "Exit fullscreen (Esc)" : "Enter fullscreen"}
            >
              {isFullscreen ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                </svg>
              )}
            </button>
          </div>
        </div>
        
        <GraphControls
          onLayoutChange={setLayoutType}
          nodeCount={filteredData.nodes.length}
          edgeCount={filteredData.edges.length}
          onSearch={setSearchTerm}
        />
      </div>

      {/* Main content */}
      <div className="flex-1 flex min-h-0">
        {/* Graph area */}
        <div className="flex-1 h-full">
          <Graph3D
            data={filteredData}
            layoutType={layoutType}
            selectedNodeId={selectedNode?.id}
            onNodeClick={handleNodeClick}
          />
        </div>

        {/* Node details sidebar */}
        {selectedNode && !isFullscreen && (
          <div className="w-80 border-l border-gray-200 bg-gray-50">
            <NodeDetails
              node={selectedNode}
              onClose={() => setSelectedNode(null)}
            />
          </div>
        )}
        
        {/* Fullscreen node details overlay */}
        {selectedNode && isFullscreen && (
          <div className="absolute top-20 right-4 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
            <NodeDetails
              node={selectedNode}
              onClose={() => setSelectedNode(null)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
