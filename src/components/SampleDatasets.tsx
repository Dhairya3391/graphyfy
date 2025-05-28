import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

interface SampleDatasetsProps {
  onUploadSuccess: () => void;
}

export function SampleDatasets({ onUploadSuccess }: SampleDatasetsProps) {
  const uploadDataset = useMutation(api.datasets.uploadDataset);

  const sampleDatasets = [
    {
      name: "Social Network",
      description: "A small social network with friend connections",
      data: {
        nodes: [
          { id: "alice", label: "Alice", group: "friends", age: 25 },
          { id: "bob", label: "Bob", group: "friends", age: 30 },
          { id: "charlie", label: "Charlie", group: "family", age: 35 },
          { id: "diana", label: "Diana", group: "work", age: 28 },
          { id: "eve", label: "Eve", group: "friends", age: 22 },
          { id: "frank", label: "Frank", group: "family", age: 45 }
        ],
        edges: [
          { source: "alice", target: "bob", weight: 1 },
          { source: "alice", target: "eve", weight: 1 },
          { source: "bob", target: "charlie", weight: 1 },
          { source: "charlie", target: "frank", weight: 1 },
          { source: "diana", target: "alice", weight: 1 },
          { source: "eve", target: "diana", weight: 1 }
        ]
      }
    },
    {
      name: "Company Hierarchy",
      description: "Organizational structure of a small company",
      data: {
        nodes: [
          { id: "ceo", label: "CEO", group: "executive", level: 1 },
          { id: "cto", label: "CTO", group: "executive", level: 2 },
          { id: "cfo", label: "CFO", group: "executive", level: 2 },
          { id: "dev1", label: "Senior Developer", group: "engineering", level: 3 },
          { id: "dev2", label: "Junior Developer", group: "engineering", level: 4 },
          { id: "acc1", label: "Accountant", group: "finance", level: 3 },
          { id: "hr1", label: "HR Manager", group: "hr", level: 3 }
        ],
        edges: [
          { source: "ceo", target: "cto", weight: 1 },
          { source: "ceo", target: "cfo", weight: 1 },
          { source: "ceo", target: "hr1", weight: 1 },
          { source: "cto", target: "dev1", weight: 1 },
          { source: "dev1", target: "dev2", weight: 1 },
          { source: "cfo", target: "acc1", weight: 1 }
        ]
      }
    },
    {
      name: "Knowledge Graph",
      description: "Concepts and their relationships",
      data: {
        nodes: [
          { id: "ai", label: "Artificial Intelligence", group: "technology" },
          { id: "ml", label: "Machine Learning", group: "technology" },
          { id: "dl", label: "Deep Learning", group: "technology" },
          { id: "nn", label: "Neural Networks", group: "technology" },
          { id: "python", label: "Python", group: "programming" },
          { id: "tensorflow", label: "TensorFlow", group: "framework" },
          { id: "pytorch", label: "PyTorch", group: "framework" }
        ],
        edges: [
          { source: "ai", target: "ml", weight: 1 },
          { source: "ml", target: "dl", weight: 1 },
          { source: "dl", target: "nn", weight: 1 },
          { source: "ml", target: "python", weight: 1 },
          { source: "dl", target: "tensorflow", weight: 1 },
          { source: "dl", target: "pytorch", weight: 1 },
          { source: "python", target: "tensorflow", weight: 1 },
          { source: "python", target: "pytorch", weight: 1 }
        ]
      }
    }
  ];

  const handleLoadSample = async (sample: typeof sampleDatasets[0]) => {
    try {
      await uploadDataset({
        name: sample.name,
        description: sample.description,
        data: JSON.stringify(sample.data),
      });
      toast.success(`${sample.name} dataset loaded successfully!`);
      onUploadSuccess();
    } catch {
      toast.error("Failed to load sample dataset");
    }
  };

  return (
    <div className="space-y-3">
      <div className="text-center mb-3">
        <h3 className="text-sm font-medium text-black mb-1">Sample Datasets</h3>
        <p className="text-xs text-gray-500">Try these examples to get started</p>
      </div>
      
      <div className="space-y-2">
        {sampleDatasets.map((sample, index) => (
          <div key={index} className="border border-gray-200 rounded-md p-3 hover:bg-gray-50 transition-colors">
            <div className="flex justify-between items-start">
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-medium text-black mb-1">{sample.name}</h4>
                <p className="text-xs text-gray-600 mb-2">{sample.description}</p>
                
                <div className="flex items-center gap-3 text-xs text-gray-500">
                  <span>{sample.data.nodes.length} nodes</span>
                  <span>{sample.data.edges.length} edges</span>
                </div>
              </div>
              
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  void handleLoadSample(sample);
                }}
                className="btn-secondary text-xs px-2 py-1"
              >
                Load
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
