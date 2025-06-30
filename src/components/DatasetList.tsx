import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { Id } from "../../convex/_generated/dataModel";

interface DatasetListProps {
  onSelectDataset: (datasetId: Id<"datasets">) => void;
  selectedDatasetId?: Id<"datasets">;
}

export function DatasetList({ onSelectDataset, selectedDatasetId }: DatasetListProps) {
  const datasets = useQuery(api.datasets.getUserDatasets) || [];
  const deleteDataset = useMutation(api.datasets.deleteDataset);

  const handleDelete = async (datasetId: Id<"datasets">) => {
    if (confirm("Are you sure you want to delete this dataset? This action cannot be undone.")) {
      try {
        await deleteDataset({ datasetId });
        toast.success("Dataset deleted successfully");
      } catch {
        toast.error("Failed to delete dataset");
      }
    }
  };

  if (datasets.length === 0) {
    return (
      <div className="text-center py-6">
        <div className="w-10 h-10 bg-gray-100 rounded-lg mx-auto mb-3 flex items-center justify-center">
          <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
        </div>
        <p className="text-sm text-gray-600 mb-1">No datasets yet</p>
        <p className="text-xs text-gray-500">Upload your first dataset to get started</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {datasets.map((dataset) => (
        <div
          key={dataset._id}
          className={`group relative p-3 rounded-md border transition-colors cursor-pointer ${
            selectedDatasetId === dataset._id 
              ? "bg-black text-white border-black" 
              : "bg-white border-gray-200 hover:bg-gray-50 hover:border-gray-300"
          }`}
          onClick={() => onSelectDataset(dataset._id)}
        >
          <div className="flex justify-between items-start">
            <div className="flex-1 min-w-0">
              <h3 className={`font-medium text-sm truncate mb-1 ${
                selectedDatasetId === dataset._id ? 'text-white' : 'text-black'
              }`}>
                {dataset.name}
              </h3>
              
              {dataset.description && (
                <p className={`text-xs mb-2 line-clamp-2 ${
                  selectedDatasetId === dataset._id ? 'text-gray-300' : 'text-gray-600'
                }`}>
                  {dataset.description}
                </p>
              )}
              
              <div className="flex items-center gap-3 text-xs">
                <span className={selectedDatasetId === dataset._id ? 'text-gray-300' : 'text-gray-500'}>
                  {dataset.nodeCount} nodes
                </span>
                <span className={selectedDatasetId === dataset._id ? 'text-gray-300' : 'text-gray-500'}>
                  {dataset.edgeCount} edges
                </span>
              </div>
            </div>
            
            <button
              onClick={(e) => {
                e.stopPropagation();
                void handleDelete(dataset._id);
              }}
              className={`opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded ${
                selectedDatasetId === dataset._id 
                  ? 'text-gray-400 hover:text-white hover:bg-gray-800' 
                  : 'text-gray-400 hover:text-red-500 hover:bg-red-50'
              }`}
              title="Delete dataset"
            >
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
