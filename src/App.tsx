import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { useState } from "react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";
import { DataUpload } from "./components/DataUpload";
import { DatasetList } from "./components/DatasetList";
import { GraphViewer } from "./components/GraphViewer";
import { SampleDatasets } from "./components/SampleDatasets";
import { Id } from "../convex/_generated/dataModel";

export default function App() {
  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 h-16 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-black rounded-md"></div>
            <div>
              <h2 className="text-xl font-semibold text-black">Graphyfy</h2>
              <p className="text-xs text-gray-500">3D Graph Visualization</p>
            </div>
          </div>
          <SignOutButton />
        </div>
      </header>
      <main className="p-6">
        <Content />
      </main>
      <Toaster 
        position="bottom-right" 
        toastOptions={{
          style: {
            background: '#ffffff',
            border: '1px solid #e5e7eb',
            borderRadius: '6px',
            color: '#000000',
          }
        }}
      />
    </div>
  );
}

function Content() {
  const loggedInUser = useQuery(api.auth.loggedInUser);
  const [selectedDatasetId, setSelectedDatasetId] = useState<Id<"datasets"> | undefined>(undefined);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleUploadSuccess = () => {
    setRefreshKey(prev => prev + 1);
  };

  const handleSelectDataset = (datasetId: Id<"datasets">) => {
    setSelectedDatasetId(datasetId);
  };

  if (loggedInUser === undefined) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <Authenticated>
        <div className="mb-8">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-semibold text-black mb-3">
              Welcome back, {loggedInUser?.email?.split('@')[0] ?? "friend"}
            </h1>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Transform your data into interactive 3D visualizations.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-5 gap-8">
          {/* Sidebar */}
          <div className="xl:col-span-1 space-y-6">
            <div className="card-minimal-lg">
              <h3 className="text-lg font-medium text-black mb-4 pb-4 border-b border-gray-200">
                Data Sources
              </h3>
              <div className="space-y-6">
                <DataUpload onUploadSuccess={handleUploadSuccess} />
                <SampleDatasets onUploadSuccess={handleUploadSuccess} />
              </div>
            </div>
            
            <div className="card-minimal-lg">
              <h3 className="text-lg font-medium text-black mb-4 pb-4 border-b border-gray-200">
                Your Datasets
              </h3>
              <DatasetList 
                key={refreshKey}
                onSelectDataset={handleSelectDataset}
                selectedDatasetId={selectedDatasetId}
              />
            </div>
          </div>

          {/* Main content */}
          <div className="xl:col-span-4">
            {selectedDatasetId ? (
              <div className="card-minimal-lg min-h-[700px]">
                <GraphViewer datasetId={selectedDatasetId} />
              </div>
            ) : (
              <div className="card-minimal-lg p-12 text-center min-h-[700px] flex items-center justify-center">
                <div className="max-w-4xl mx-auto">
                  <div className="w-16 h-16 bg-gray-100 rounded-lg mx-auto mb-6 flex items-center justify-center">
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-medium text-black mb-3">Select a Dataset</h3>
                  <p className="text-gray-600 mb-8">
                    Choose a dataset from the sidebar to begin visualizing your data in 3D space.
                  </p>
                  
                  {/* Features Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-xl border border-blue-100">
                      <h4 className="font-semibold text-blue-800 mb-3 flex items-center gap-2">
                        <span className="text-xl">⚡</span> High Performance
                      </h4>
                      <ul className="space-y-2 text-slate-600">
                        <li className="flex items-start gap-2">
                          <span className="text-green-500 mt-0.5">•</span>
                          Supports 10,000+ nodes
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-green-500 mt-0.5">•</span>
                          Real-time interaction
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-green-500 mt-0.5">•</span>
                          GPU-accelerated rendering
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-green-500 mt-0.5">•</span>
                          Level-of-detail optimization
                        </li>
                      </ul>
                    </div>
                    
                    <div className="bg-gradient-to-br from-emerald-50 to-cyan-50 p-6 rounded-xl border border-emerald-100">
                      <h4 className="font-semibold text-emerald-800 mb-3 flex items-center gap-2">
                        <span className="text-xl">📊</span> Rich Data Support
                      </h4>
                      <ul className="space-y-2 text-slate-600">
                        <li className="flex items-start gap-2">
                          <span className="text-green-500 mt-0.5">•</span>
                          JSON graph structures
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-green-500 mt-0.5">•</span>
                          CSV with auto-detection
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-green-500 mt-0.5">•</span>
                          Drag & drop interface
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-green-500 mt-0.5">•</span>
                          Pre-built sample datasets
                        </li>
                      </ul>
                    </div>
                    
                    <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-xl border border-purple-100">
                      <h4 className="font-semibold text-purple-800 mb-3 flex items-center gap-2">
                        <span className="text-xl">🎮</span> Interactive Experience
                      </h4>
                      <ul className="space-y-2 text-slate-600">
                        <li className="flex items-start gap-2">
                          <span className="text-green-500 mt-0.5">•</span>
                          Smooth 3D navigation
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-green-500 mt-0.5">•</span>
                          Node selection & details
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-green-500 mt-0.5">•</span>
                          Real-time filtering
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-green-500 mt-0.5">•</span>
                          Multiple layout algorithms
                        </li>
                      </ul>
                    </div>
                    
                    <div className="bg-gradient-to-br from-orange-50 to-red-50 p-6 rounded-xl border border-orange-100">
                      <h4 className="font-semibold text-orange-800 mb-3 flex items-center gap-2">
                        <span className="text-xl">🎨</span> Advanced Visualization
                      </h4>
                      <ul className="space-y-2 text-slate-600">
                        <li className="flex items-start gap-2">
                          <span className="text-green-500 mt-0.5">•</span>
                          Force-directed physics
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-green-500 mt-0.5">•</span>
                          Smart color coding
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-green-500 mt-0.5">•</span>
                          Dynamic edge highlighting
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-green-500 mt-0.5">•</span>
                          Export capabilities
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </Authenticated>

      <Unauthenticated>
        <div className="max-w-md mx-auto mt-12">
          <div className="text-center mb-8">
            <div className="w-12 h-12 bg-black rounded-lg mx-auto mb-4"></div>
            <h1 className="text-3xl font-semibold text-black mb-4">
              Graphyfy
            </h1>
            <p className="text-gray-600">
              Transform data into 3D visualizations
            </p>
          </div>
          <div className="card-minimal-lg">
            <SignInForm />
          </div>
        </div>
      </Unauthenticated>
    </div>
  );
}