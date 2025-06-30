import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

interface DataUploadProps {
  onUploadSuccess: () => void;
}

export function DataUpload({ onUploadSuccess }: DataUploadProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [parseProgress, _setParseProgress] = useState<string>("");
  
  const uploadDataset = useMutation(api.datasets.uploadDataset);

  const handleFileChange = (selectedFile: File) => {
    setFile(selectedFile);
    if (!name) {
      setName(selectedFile.name.replace(/\.[^/.]+$/, ""));
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !name.trim()) return;

    setIsUploading(true);
    
    const uploadAsync = async () => {
      try {
      const text = await file.text();
      let data;

      // Try to parse as JSON first
      try {
        data = JSON.parse(text);
      } catch {
        // If not JSON, try to parse as CSV
        data = parseCSV(text);
      }

      // Ensure data has the required structure
      if (!data.nodes || !Array.isArray(data.nodes)) {
        throw new Error("Data must contain a 'nodes' array");
      }

      // Validate nodes have required fields
      data.nodes = data.nodes.map((node: any, index: number) => ({
        id: node.id || index.toString(),
        label: node.label || node.name || node.title || `Node ${index + 1}`,
        group: node.group || node.category || node.type || 'default',
        ...node
      }));

      // Ensure edges are valid
      if (!data.edges) {
        data.edges = [];
      }

      const nodeIds = new Set(data.nodes.map((n: any) => n.id));
      data.edges = data.edges.filter((edge: any) => 
        edge.source && edge.target && 
        nodeIds.has(edge.source) && nodeIds.has(edge.target)
      );

      await uploadDataset({
        name: name.trim(),
        description: description.trim() || undefined,
        data: JSON.stringify(data),
      });

      toast.success("Dataset uploaded successfully!");
      setName("");
      setDescription("");
      setFile(null);
      onUploadSuccess();
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Failed to upload dataset");
      } finally {
        setIsUploading(false);
      }
    };
    
    void uploadAsync();
  };

  const parseCSV = (text: string) => {
    const lines = text.trim().split('\n');
    if (lines.length < 2) {
      throw new Error("CSV must have at least a header row and one data row");
    }
    
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    
    const nodes = lines.slice(1).map((line, index) => {
      const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
      const node: any = { id: index.toString() };
      
      headers.forEach((header, i) => {
        if (values[i] !== undefined && values[i] !== '') {
          // Try to parse numbers
          const numValue = parseFloat(values[i]);
          node[header] = isNaN(numValue) ? values[i] : numValue;
        }
      });
      
      return node;
    });

    // Create edges based on similarity or explicit relationships
    const edges: any[] = [];
    
    // Look for explicit relationship columns
    const relationshipColumns = headers.filter(h => 
      h.toLowerCase().includes('connect') || 
      h.toLowerCase().includes('link') || 
      h.toLowerCase().includes('relation')
    );

    if (relationshipColumns.length > 0) {
      // Use explicit relationships
      nodes.forEach((node, _i) => {
        relationshipColumns.forEach(col => {
          const relatedIds = String(node[col]).split(/[,;|]/).map(id => id.trim());
          relatedIds.forEach(relatedId => {
            if (relatedId && relatedId !== node.id) {
              edges.push({
                source: node.id,
                target: relatedId,
                weight: 1
              });
            }
          });
        });
      });
    } else {
      // Create edges based on similarity
      for (let i = 0; i < Math.min(nodes.length, 100); i++) {
        for (let j = i + 1; j < Math.min(nodes.length, 100); j++) {
          const similarity = calculateSimilarity(nodes[i], nodes[j]);
          if (similarity > 0.3) {
            edges.push({
              source: nodes[i].id,
              target: nodes[j].id,
              weight: similarity
            });
          }
        }
      }
    }

    return { nodes, edges };
  };

  const calculateSimilarity = (node1: any, node2: any) => {
    const keys = Object.keys(node1).filter(k => k !== 'id');
    let matches = 0;
    let total = 0;
    
    keys.forEach(key => {
      if (node1[key] !== undefined && node2[key] !== undefined) {
        total++;
        if (node1[key] === node2[key] && node1[key] !== '') {
          matches++;
        }
      }
    });
    
    return total > 0 ? matches / total : 0;
  };

  return (
    <div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-gray-600 mb-2">Dataset Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input-minimal"
            placeholder="Enter dataset name"
            required
          />
        </div>

        <div>
          <label className="block text-sm text-gray-600 mb-2">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="input-minimal resize-none"
            placeholder="Optional description"
            rows={2}
          />
        </div>

        <div>
          <label className="block text-sm text-gray-600 mb-2">Data File</label>
          <div
            className={`border-2 border-dashed rounded-md p-4 transition-colors relative ${
              dragActive ? 'border-black bg-gray-50' : 'border-gray-300 hover:border-gray-400'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <input
              id="file-upload"
              type="file"
              accept=".json,.csv,.txt"
              onChange={(e) => e.target.files?.[0] && handleFileChange(e.target.files[0])}
              className="hidden"
              required
            />
            <label 
              htmlFor="file-upload" 
              className="cursor-pointer block text-center"
            >
              {file ? (
                <div>
                  <div className="text-sm font-medium text-black">{file.name}</div>
                  <div className="text-xs text-gray-500">{(file.size / 1024).toFixed(1)} KB</div>
                </div>
              ) : (
                <div>
                  <div className="text-sm text-black mb-1">Drop file here or click to browse</div>
                  <div className="text-xs text-gray-500">JSON, CSV, or TXT files</div>
                </div>
              )}
            </label>
          </div>
        </div>

        {parseProgress && (
          <div className="p-3 bg-gray-50 rounded-md">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
              <span className="text-sm text-black">{parseProgress}</span>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={!file || !name.trim() || isUploading}
          className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (!file || !name.trim() || isUploading) return;
            handleSubmit(e as any);
          }}
        >
          {isUploading ? 'Uploading...' : 'Upload Dataset'}
        </button>
      </form>
    </div>
  );
}
