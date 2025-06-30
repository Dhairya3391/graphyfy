import { useRef, useEffect, useState, useMemo, useCallback } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import * as THREE from "three";

interface Node {
  id: string;
  label?: string;
  group?: string;
  size?: number;
  importance?: number;
  centrality?: number;
  [key: string]: any;
}

interface Edge {
  source: string;
  target: string;
  weight?: number;
  type?: string;
  [key: string]: any;
}

interface GraphData {
  nodes: Node[];
  edges: Edge[];
}

interface Graph3DProps {
  data: GraphData;
  width?: number;
  height?: number;
  layoutType?: string;
}

interface NodePosition {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
}

// Enhanced force simulation with multiple layout algorithms
class AdvancedForceSimulation {
  private nodes: Map<string, NodePosition> = new Map();
  private edges: Edge[] = [];
  private nodeConnections: Map<string, string[]> = new Map();
  private nodeImportance: Map<string, number> = new Map();
  
  constructor(nodes: Node[], edges: Edge[]) {
    this.edges = edges;
    this.calculateNodeImportance(nodes, edges);
    
    // Initialize node positions and velocities
    nodes.forEach(node => {
      this.nodes.set(node.id, {
        x: (Math.random() - 0.5) * 50,
        y: (Math.random() - 0.5) * 50,
        z: (Math.random() - 0.5) * 50,
        vx: 0,
        vy: 0,
        vz: 0
      });
    });
    
    // Build connection map for faster lookups
    edges.forEach(edge => {
      if (!this.nodeConnections.has(edge.source)) {
        this.nodeConnections.set(edge.source, []);
      }
      if (!this.nodeConnections.has(edge.target)) {
        this.nodeConnections.set(edge.target, []);
      }
      this.nodeConnections.get(edge.source)!.push(edge.target);
      this.nodeConnections.get(edge.target)!.push(edge.source);
    });
  }
  
  private calculateNodeImportance(nodes: Node[], edges: Edge[]) {
    // Calculate degree centrality and PageRank-like importance
    const degree = new Map<string, number>();
    const connections = new Map<string, Set<string>>();
    
    // Initialize
    nodes.forEach(node => {
      degree.set(node.id, 0);
      connections.set(node.id, new Set());
    });
    
    // Count connections
    edges.forEach(edge => {
      const sourceDegree = degree.get(edge.source) || 0;
      const targetDegree = degree.get(edge.target) || 0;
      degree.set(edge.source, sourceDegree + (edge.weight || 1));
      degree.set(edge.target, targetDegree + (edge.weight || 1));
      
      connections.get(edge.source)?.add(edge.target);
      connections.get(edge.target)?.add(edge.source);
    });
    
    // Simple PageRank calculation
    const importance = new Map<string, number>();
    nodes.forEach(node => importance.set(node.id, 1.0));
    
    for (let i = 0; i < 10; i++) {
      const newImportance = new Map<string, number>();
      
      nodes.forEach(node => {
        let score = 0.15; // Damping factor
        const nodeConnections = connections.get(node.id) || new Set();
        
        nodeConnections.forEach(connectedId => {
          const connectedImportance = importance.get(connectedId) || 1;
          const connectedDegree = degree.get(connectedId) || 1;
          score += 0.85 * (connectedImportance / connectedDegree);
        });
        
        newImportance.set(node.id, score);
      });
      
      importance.clear();
      newImportance.forEach((value, key) => importance.set(key, value));
    }
    
    this.nodeImportance = importance;
  }
  
  simulate(iterations: number = 50, layoutType: string = "force"): Map<string, [number, number, number]> {
    switch (layoutType) {
      case "hierarchical":
        return this.hierarchicalLayout();
      case "circular":
        return this.circularLayout();
      case "grid":
        return this.gridLayout();
      case "cluster":
        return this.clusterLayout();
      default:
        return this.forceDirectedLayout(iterations);
    }
  }
  
  private forceDirectedLayout(iterations: number): Map<string, [number, number, number]> {
    const nodeArray = Array.from(this.nodes.keys());
    const repulsionStrength = Math.min(200, 2000 / nodeArray.length);
    const attractionStrength = 0.03;
    const damping = 0.9;
    const centeringForce = 0.002;
    
    for (let iter = 0; iter < iterations; iter++) {
      const forces = new Map<string, [number, number, number]>();
      
      // Initialize forces
      nodeArray.forEach(nodeId => {
        forces.set(nodeId, [0, 0, 0]);
      });
      
      // Repulsion forces with importance weighting
      if (nodeArray.length < 1000) {
        for (let i = 0; i < nodeArray.length; i++) {
          for (let j = i + 1; j < nodeArray.length; j++) {
            this.applyRepulsionWithImportance(nodeArray[i], nodeArray[j], repulsionStrength, forces);
          }
        }
      } else {
        this.applySpatialRepulsion(nodeArray, repulsionStrength, forces);
      }
      
      // Attraction forces along edges
      this.edges.forEach(edge => {
        this.applyAttraction(edge, attractionStrength, forces);
      });
      
      // Centering force with importance weighting
      nodeArray.forEach(nodeId => {
        const pos = this.nodes.get(nodeId)!;
        const force = forces.get(nodeId)!;
        const importance = this.nodeImportance.get(nodeId) || 1;
        const centeringWeight = centeringForce / importance; // Important nodes drift less
        
        force[0] -= pos.x * centeringWeight;
        force[1] -= pos.y * centeringWeight;
        force[2] -= pos.z * centeringWeight;
      });
      
      // Update positions with adaptive damping
      nodeArray.forEach(nodeId => {
        const pos = this.nodes.get(nodeId)!;
        const force = forces.get(nodeId)!;
        const importance = this.nodeImportance.get(nodeId) || 1;
        const adaptiveDamping = damping + (0.05 * importance); // Important nodes move more smoothly
        
        pos.vx = (pos.vx + force[0]) * Math.min(adaptiveDamping, 0.95);
        pos.vy = (pos.vy + force[1]) * Math.min(adaptiveDamping, 0.95);
        pos.vz = (pos.vz + force[2]) * Math.min(adaptiveDamping, 0.95);
        
        pos.x += pos.vx;
        pos.y += pos.vy;
        pos.z += pos.vz;
      });
    }
    
    return this.getPositionsMap();
  }
  
  private hierarchicalLayout(): Map<string, [number, number, number]> {
    const nodeArray = Array.from(this.nodes.keys());
    const levels = new Map<string, number>();
    const visited = new Set<string>();
    
    // Find root nodes (nodes with high importance and few incoming edges)
    const incomingEdges = new Map<string, number>();
    nodeArray.forEach(id => incomingEdges.set(id, 0));
    
    this.edges.forEach(edge => {
      const count = incomingEdges.get(edge.target) || 0;
      incomingEdges.set(edge.target, count + 1);
    });
    
    const roots = nodeArray
      .filter(id => (incomingEdges.get(id) || 0) <= 1)
      .sort((a, b) => (this.nodeImportance.get(b) || 0) - (this.nodeImportance.get(a) || 0))
      .slice(0, Math.max(1, Math.floor(nodeArray.length / 10)));
    
    // BFS to assign levels
    const queue = roots.map(id => ({ id, level: 0 }));
    roots.forEach(id => {
      levels.set(id, 0);
      visited.add(id);
    });
    
    while (queue.length > 0) {
      const { id, level } = queue.shift()!;
      const connections = this.nodeConnections.get(id) || [];
      
      connections.forEach(connectedId => {
        if (!visited.has(connectedId)) {
          levels.set(connectedId, level + 1);
          visited.add(connectedId);
          queue.push({ id: connectedId, level: level + 1 });
        }
      });
    }
    
    // Position nodes by level
    const levelGroups = new Map<number, string[]>();
    levels.forEach((level, nodeId) => {
      if (!levelGroups.has(level)) {
        levelGroups.set(level, []);
      }
      levelGroups.get(level)!.push(nodeId);
    });
    
    const result = new Map<string, [number, number, number]>();
    const maxLevel = Math.max(...Array.from(levels.values()));
    
    levelGroups.forEach((nodeIds, level) => {
      const y = (level - maxLevel / 2) * 15;
      const radius = Math.max(10, nodeIds.length * 2);
      
      nodeIds.forEach((nodeId, index) => {
        const angle = (index / nodeIds.length) * Math.PI * 2;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        result.set(nodeId, [x, y, z]);
      });
    });
    
    return result;
  }
  
  private circularLayout(): Map<string, [number, number, number]> {
    const nodeArray = Array.from(this.nodes.keys());
    const result = new Map<string, [number, number, number]>();
    
    // Group by importance/centrality
    const sortedNodes = nodeArray.sort((a, b) => 
      (this.nodeImportance.get(b) || 0) - (this.nodeImportance.get(a) || 0)
    );
    
    const layers = 3;
    const nodesPerLayer = Math.ceil(nodeArray.length / layers);
    
    for (let layer = 0; layer < layers; layer++) {
      const startIdx = layer * nodesPerLayer;
      const endIdx = Math.min(startIdx + nodesPerLayer, sortedNodes.length);
      const layerNodes = sortedNodes.slice(startIdx, endIdx);
      
      const radius = 15 + layer * 10;
      const height = (layer - 1) * 8;
      
      layerNodes.forEach((nodeId, index) => {
        const angle = (index / layerNodes.length) * Math.PI * 2;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        result.set(nodeId, [x, height, z]);
      });
    }
    
    return result;
  }
  
  private gridLayout(): Map<string, [number, number, number]> {
    const nodeArray = Array.from(this.nodes.keys());
    const result = new Map<string, [number, number, number]>();
    
    const gridSize = Math.ceil(Math.cbrt(nodeArray.length));
    const spacing = 8;
    
    nodeArray.forEach((nodeId, index) => {
      const x = (index % gridSize) * spacing - (gridSize * spacing) / 2;
      const y = (Math.floor(index / gridSize) % gridSize) * spacing - (gridSize * spacing) / 2;
      const z = Math.floor(index / (gridSize * gridSize)) * spacing - (gridSize * spacing) / 2;
      result.set(nodeId, [x, y, z]);
    });
    
    return result;
  }
  
  private clusterLayout(): Map<string, [number, number, number]> {
    // Group nodes by their 'group' property or create clusters based on connections
    const clusters = new Map<string, string[]>();
    const nodeArray = Array.from(this.nodes.keys());
    
    // Simple clustering based on connections
    const visited = new Set<string>();
    let clusterId = 0;
    
    nodeArray.forEach(nodeId => {
      if (!visited.has(nodeId)) {
        const cluster: string[] = [];
        const queue = [nodeId];
        const currentCluster = `cluster_${clusterId++}`;
        
        while (queue.length > 0 && cluster.length < 20) { // Limit cluster size
          const current = queue.shift()!;
          if (visited.has(current)) continue;
          
          visited.add(current);
          cluster.push(current);
          
          const connections = this.nodeConnections.get(current) || [];
          connections.slice(0, 3).forEach(connectedId => { // Limit connections per node
            if (!visited.has(connectedId)) {
              queue.push(connectedId);
            }
          });
        }
        
        clusters.set(currentCluster, cluster);
      }
    });
    
    // Position clusters
    const result = new Map<string, [number, number, number]>();
    const clusterKeys = Array.from(clusters.keys());
    const clusterRadius = 25;
    
    clusterKeys.forEach((clusterId, clusterIndex) => {
      const clusterAngle = (clusterIndex / clusterKeys.length) * Math.PI * 2;
      const clusterX = Math.cos(clusterAngle) * clusterRadius;
      const clusterZ = Math.sin(clusterAngle) * clusterRadius;
      
      const clusterNodes = clusters.get(clusterId)!;
      const nodeRadius = Math.max(5, clusterNodes.length);
      
      clusterNodes.forEach((nodeId, nodeIndex) => {
        const nodeAngle = (nodeIndex / clusterNodes.length) * Math.PI * 2;
        const x = clusterX + Math.cos(nodeAngle) * nodeRadius;
        const z = clusterZ + Math.sin(nodeAngle) * nodeRadius;
        const y = (Math.random() - 0.5) * 10;
        result.set(nodeId, [x, y, z]);
      });
    });
    
    return result;
  }
  
  private applyRepulsionWithImportance(nodeId1: string, nodeId2: string, strength: number, forces: Map<string, [number, number, number]>) {
    const pos1 = this.nodes.get(nodeId1)!;
    const pos2 = this.nodes.get(nodeId2)!;
    const importance1 = this.nodeImportance.get(nodeId1) || 1;
    const importance2 = this.nodeImportance.get(nodeId2) || 1;
    
    const dx = pos1.x - pos2.x;
    const dy = pos1.y - pos2.y;
    const dz = pos1.z - pos2.z;
    const distance = Math.sqrt(dx * dx + dy * dy + dz * dz) + 0.1;
    
    // Important nodes repel more strongly
    const adjustedStrength = strength * Math.sqrt(importance1 * importance2);
    const force = adjustedStrength / (distance * distance);
    const fx = (dx / distance) * force;
    const fy = (dy / distance) * force;
    const fz = (dz / distance) * force;
    
    const force1 = forces.get(nodeId1)!;
    const force2 = forces.get(nodeId2)!;
    force1[0] += fx; force1[1] += fy; force1[2] += fz;
    force2[0] -= fx; force2[1] -= fy; force2[2] -= fz;
  }
  
  private applySpatialRepulsion(nodeArray: string[], strength: number, forces: Map<string, [number, number, number]>) {
    const cellSize = 15;
    const cells = new Map<string, string[]>();
    
    nodeArray.forEach(nodeId => {
      const pos = this.nodes.get(nodeId)!;
      const cellX = Math.floor(pos.x / cellSize);
      const cellY = Math.floor(pos.y / cellSize);
      const cellZ = Math.floor(pos.z / cellSize);
      const cellKey = `${cellX},${cellY},${cellZ}`;
      
      if (!cells.has(cellKey)) {
        cells.set(cellKey, []);
      }
      cells.get(cellKey)!.push(nodeId);
    });
    
    cells.forEach((cellNodes, cellKey) => {
      const [cellX, cellY, cellZ] = cellKey.split(',').map(Number);
      
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          for (let dz = -1; dz <= 1; dz++) {
            const neighborKey = `${cellX + dx},${cellY + dy},${cellZ + dz}`;
            const neighborNodes = cells.get(neighborKey);
            
            if (neighborNodes) {
              for (const node1 of cellNodes) {
                for (const node2 of neighborNodes) {
                  if (node1 !== node2) {
                    this.applyRepulsionWithImportance(node1, node2, strength, forces);
                  }
                }
              }
            }
          }
        }
      }
    });
  }
  
  private applyAttraction(edge: Edge, strength: number, forces: Map<string, [number, number, number]>) {
    const pos1 = this.nodes.get(edge.source);
    const pos2 = this.nodes.get(edge.target);
    if (!pos1 || !pos2) return;

    const dx = pos2.x - pos1.x;
    const dy = pos2.y - pos1.y;
    const dz = pos2.z - pos1.z;
    const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
    
    const edgeWeight = edge.weight || 1;
    const force = distance * strength * edgeWeight;
    const fx = (dx / distance) * force;
    const fy = (dy / distance) * force;
    const fz = (dz / distance) * force;
    
    const force1 = forces.get(edge.source)!;
    const force2 = forces.get(edge.target)!;
    force1[0] += fx; force1[1] += fy; force1[2] += fz;
    force2[0] -= fx; force2[1] -= fy; force2[2] -= fz;
  }
  
  private getPositionsMap(): Map<string, [number, number, number]> {
    const result = new Map<string, [number, number, number]>();
    this.nodes.forEach((pos, nodeId) => {
      result.set(nodeId, [pos.x, pos.y, pos.z]);
    });
    return result;
  }
}

// Enhanced node rendering with better visuals
function EnhancedNodeInstances({ nodes, nodePositions, selectedNode, onNodeClick, getNodeColor, getNodeSize }: {
  nodes: Node[];
  nodePositions: Map<string, [number, number, number]>;
  selectedNode: Node | null;
  onNodeClick: (node: Node) => void;
  getNodeColor: (node: Node) => string;
  getNodeSize: (node: Node) => number;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  
  const instanceData = useMemo(() => {
    return nodes.map((node, index) => {
      const position = nodePositions.get(node.id) || [0, 0, 0];
      const color = new THREE.Color(getNodeColor(node));
      const size = getNodeSize(node);
      const isSelected = selectedNode?.id === node.id;
      const isHovered = hoveredIndex === index;
      
      return {
        position: position,
        color,
        size,
        isSelected,
        isHovered,
        node,
        index
      };
    });
  }, [nodes, nodePositions, selectedNode, hoveredIndex, getNodeColor, getNodeSize]);
  
  useEffect(() => {
    if (!meshRef.current) return;
    
    const tempMatrix = new THREE.Matrix4();
    
    instanceData.forEach((data, i) => {
      let scale = data.size;
      if (data.isSelected) scale *= 1.8;
      else if (data.isHovered) scale *= 1.4;
      
      tempMatrix.setPosition(...data.position);
      tempMatrix.scale(new THREE.Vector3(scale, scale, scale));
      meshRef.current!.setMatrixAt(i, tempMatrix);
      
      let color = data.color;
      if (data.isSelected) color = new THREE.Color('#ff4757');
      else if (data.isHovered) color = new THREE.Color('#3742fa');
      
      meshRef.current!.setColorAt(i, color);
    });
    
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  }, [instanceData]);
  
  const handleClick = useCallback((event: any) => {
    if (event.instanceId !== undefined) {
      const node = instanceData[event.instanceId]?.node;
      if (node) {
        onNodeClick(node);
      }
    }
  }, [instanceData, onNodeClick]);
  
  const handlePointerOver = useCallback((event: any) => {
    if (event.instanceId !== undefined) {
      setHoveredIndex(event.instanceId);
      document.body.style.cursor = 'pointer';
    }
  }, []);
  
  const handlePointerOut = useCallback(() => {
    setHoveredIndex(null);
    document.body.style.cursor = 'default';
  }, []);
  
  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, nodes.length]}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      castShadow
      receiveShadow
    >
      <sphereGeometry args={[1, 32, 32]} />
      <meshPhysicalMaterial 
        metalness={0.2}
        roughness={0.3}
        clearcoat={0.8}
        clearcoatRoughness={0.2}
        reflectivity={0.5}
        envMapIntensity={1}
        transparent
        opacity={0.95}
      />
    </instancedMesh>
  );
}

// Enhanced edge rendering with different edge types
function EnhancedEdgeLines({ edges, nodePositions, selectedNode }: {
  edges: Edge[];
  nodePositions: Map<string, [number, number, number]>;
  selectedNode: Node | null;
}) {
  const linesRef = useRef<THREE.LineSegments>(null);
  
  const { positions, colors } = useMemo(() => {
    const positions: number[] = [];
    const colors: number[] = [];
    
    edges.forEach(edge => {
      const startPos = nodePositions.get(edge.source);
      const endPos = nodePositions.get(edge.target);
      
      if (startPos && endPos) {
        positions.push(...startPos, ...endPos);
        
        const isConnectedToSelected = selectedNode && 
          (edge.source === selectedNode.id || edge.target === selectedNode.id);
        
        let color: THREE.Color;
        
        if (isConnectedToSelected) {
          color = new THREE.Color('#ff4757');
        } else {
          const weight = edge.weight || 1;
          const intensity = Math.min(weight / 5, 1);
          color = new THREE.Color().setHSL(0.6, 0.7, 0.3 + intensity * 0.4);
        }
        
        colors.push(color.r, color.g, color.b, color.r, color.g, color.b);
      }
    });
    
    return { positions, colors };
  }, [edges, nodePositions, selectedNode]);
  
  useEffect(() => {
    if (linesRef.current) {
      const geometry = linesRef.current.geometry;
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    }
  }, [positions, colors]);
  
  return (
    <lineSegments ref={linesRef}>
      <bufferGeometry />
      <lineBasicMaterial 
        vertexColors 
        transparent 
        opacity={0.8}
        linewidth={3}
        blending={THREE.AdditiveBlending}
      />
    </lineSegments>
  );
}

// Enhanced labels with better positioning and styling
function EnhancedNodeLabels({ nodes, nodePositions, selectedNode, camera }: {
  nodes: Node[];
  nodePositions: Map<string, [number, number, number]>;
  selectedNode: Node | null;
  camera: THREE.Camera;
}) {
  const [visibleLabels, setVisibleLabels] = useState<Node[]>([]);
  
  useFrame(() => {
    const cameraDistance = camera.position.length();
    const maxLabels = cameraDistance < 30 ? 25 : cameraDistance < 60 ? 15 : 8;
    
    const labelsToShow: Node[] = [];
    
    if (selectedNode) {
      labelsToShow.push(selectedNode);
    }
    
    // Show labels for important nodes and those close to camera
    const nodeDistances = nodes
      .filter(node => node.id !== selectedNode?.id)
      .map(node => {
        const pos = nodePositions.get(node.id);
        if (!pos) return { node, distance: Infinity, importance: 0 };
        
        const distance = camera.position.distanceTo(new THREE.Vector3(...pos));
        const importance = node.importance || node.centrality || 1;
        const score = importance / (distance * 0.1); // Combine importance and proximity
        
        return { node, distance, importance, score };
      })
      .sort((a, b) => (b.score || 0) - (a.score || 0))
      .slice(0, maxLabels - labelsToShow.length);
    
    labelsToShow.push(...nodeDistances.map(item => item.node));
    setVisibleLabels(labelsToShow);
  });
  
  return (
    <>
      {visibleLabels.map(node => {
        const position = nodePositions.get(node.id);
        if (!position) return null;
        
        const isSelected = selectedNode?.id === node.id;
        
        return (
          <Html
            key={node.id}
            position={[position[0], position[1] + 2, position[2]]}
            center
            distanceFactor={10}
          >
            <div className={`
              px-2 py-1 rounded-md text-xs font-medium pointer-events-none
              ${isSelected 
                ? 'bg-red-500 text-white shadow-lg' 
                : 'bg-white/90 text-gray-800 shadow-md border'
              }
            `}>
              {node.label || node.id}
            </div>
          </Html>
        );
      })}
    </>
  );
}

function GraphScene({ data, layoutType = "force" }: { data: GraphData; layoutType?: string }) {
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [nodePositions, setNodePositions] = useState<Map<string, [number, number, number]>>(new Map());
  const [isSimulating, setIsSimulating] = useState(true);
  const { camera } = useThree();
  
  useEffect(() => {
    setIsSimulating(true);
    
    if (data.nodes.length > 1000) {
      // For very large datasets, use simplified circular layout
      const positions = new Map<string, [number, number, number]>();
      const radius = Math.sqrt(data.nodes.length) * 3;
      
      data.nodes.forEach((node, index) => {
        const angle = (index / data.nodes.length) * Math.PI * 2;
        const layer = Math.floor(index / 50);
        const layerRadius = radius + layer * 10;
        const height = (Math.random() - 0.5) * 20;
        
        positions.set(node.id, [
          Math.cos(angle) * layerRadius,
          height,
          Math.sin(angle) * layerRadius
        ]);
      });
      
      setNodePositions(positions);
      setIsSimulating(false);
    } else {
      // Use advanced simulation for smaller datasets
      const simulation = new AdvancedForceSimulation(data.nodes, data.edges);
      const iterations = data.nodes.length > 200 ? 30 : data.nodes.length > 50 ? 50 : 80;
      const positions = simulation.simulate(iterations, layoutType);
      setNodePositions(positions);
      setIsSimulating(false);
    }
  }, [data, layoutType]);
  
  const getNodeColor = useCallback((node: Node) => {
    if (!node.group) {
      const importance = node.importance || 1;
      return `hsl(${220 + importance * 40}, 70%, ${50 + importance * 20}%)`;
    }
    
    const hash = node.group.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    const hue = Math.abs(hash) % 360;
    return `hsl(${hue}, 75%, 60%)`;
  }, []);
  
  const getNodeSize = useCallback((node: Node) => {
    const baseSize = 0.8;
    const importance = node.importance || node.centrality || 1;
    const connections = data.edges.filter(e => e.source === node.id || e.target === node.id).length;
    const sizeMultiplier = 1 + Math.log(1 + connections) * 0.3 + importance * 0.5;
    return baseSize * Math.min(sizeMultiplier, 3);
  }, [data.edges]);
  
  if (isSimulating) {
    return (
      <Html center>
        <div className="flex items-center gap-3 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-lg shadow-lg">
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
          <span className="text-gray-700 font-medium">Calculating {layoutType} layout...</span>
        </div>
      </Html>
    );
  }
  
  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[20, 20, 20]} intensity={1} castShadow />
      <pointLight position={[-20, -20, -20]} intensity={0.5} />
      <directionalLight position={[0, 10, 5]} intensity={0.3} />
      
      <EnhancedNodeInstances
        nodes={data.nodes}
        nodePositions={nodePositions}
        selectedNode={selectedNode}
        onNodeClick={setSelectedNode}
        getNodeColor={getNodeColor}
        getNodeSize={getNodeSize}
      />
      
      <EnhancedEdgeLines
        edges={data.edges}
        nodePositions={nodePositions}
        selectedNode={selectedNode}
      />
      
      <EnhancedNodeLabels
        nodes={data.nodes}
        nodePositions={nodePositions}
        selectedNode={selectedNode}
        camera={camera}
      />
      
      <OrbitControls 
        enablePan 
        enableZoom 
        enableRotate 
        maxDistance={300}
        minDistance={3}
        enableDamping
        dampingFactor={0.05}
      />
    </>
  );
}

export function Graph3D({ data, width = 800, height = 600, layoutType = "force" }: Graph3DProps) {
  return (
    <div style={{ width, height }} className="rounded-2xl overflow-hidden bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 relative shadow-2xl">
      <Canvas 
        camera={{ position: [0, 0, 80], fov: 60 }}
        gl={{ 
          antialias: true, 
          alpha: false,
          powerPreference: "high-performance",
          stencil: false,
          depth: true,
          preserveDrawingBuffer: false,
          failIfMajorPerformanceCaveat: false
        }}
        dpr={[1, 2]}
        shadows="soft"
        frameloop="demand"
        onCreated={({ gl }) => {
          // Add context loss handling
          gl.domElement.addEventListener('webglcontextlost', (event) => {
            event.preventDefault();
            console.warn('WebGL context lost, attempting to restore...');
          });
          
          gl.domElement.addEventListener('webglcontextrestored', () => {
            console.log('WebGL context restored');
          });
        }}
      >
        {/* Enhanced atmosphere */}
        <fog attach="fog" args={['#0f1629', 80, 250]} />
        
        {/* Enhanced lighting setup */}
        <ambientLight intensity={0.3} color="#4a5568" />
        <directionalLight 
          position={[10, 10, 10]} 
          intensity={0.8} 
          color="#e2e8f0"
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-far={50}
          shadow-camera-left={-10}
          shadow-camera-right={10}
          shadow-camera-top={10}
          shadow-camera-bottom={-10}
        />
        <pointLight position={[-10, -10, -10]} intensity={0.4} color="#4299e1" />
        <pointLight position={[10, -10, 10]} intensity={0.3} color="#9f7aea" />
        <hemisphereLight args={["#87ceeb", "#98fb98", 0.4]} />
        
        <GraphScene data={data} layoutType={layoutType} />
      </Canvas>
      
      {/* Enhanced overlay UI */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Top gradient overlay */}
        <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-black/20 to-transparent"></div>
        
        {/* Bottom gradient overlay */}
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-black/20 to-transparent"></div>
        
        {/* Performance indicator */}
        <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-sm text-white text-xs px-3 py-2 rounded-xl border border-white/10">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="font-medium">{data.nodes.length.toLocaleString()} nodes</span>
            <span className="text-gray-300">•</span>
            <span className="font-medium">{data.edges.length.toLocaleString()} edges</span>
          </div>
        </div>
        
        {/* Layout indicator */}
        <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-sm text-white text-xs px-3 py-2 rounded-xl border border-white/10">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
            <span className="capitalize font-medium">{layoutType} Layout</span>
          </div>
        </div>
        
        {/* Navigation hint */}
        <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-sm text-white text-xs px-3 py-2 rounded-xl border border-white/10">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5" />
              </svg>
              <span>Drag to rotate • Scroll to zoom</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>Click nodes to select</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
