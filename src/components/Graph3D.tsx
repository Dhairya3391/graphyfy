import { useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";

interface Node {
  id: string;
  label?: string;
  group?: string;
  size?: number;
  [key: string]: any;
}

interface Edge {
  source: string;
  target: string;
  weight?: number;
  [key: string]: any;
}

interface GraphData {
  nodes: Node[];
  edges: Edge[];
}

interface Graph3DProps {
  data: GraphData;
  layoutType?: string;
  selectedNodeId?: string;
  onNodeClick?: (nodeId: string) => void;
}

// Simple force simulation
class SimpleForceSimulation {
  private positions = new Map<string, THREE.Vector3>();
  private velocities = new Map<string, THREE.Vector3>();
  private nodes: Node[] = [];
  private edges: Edge[] = [];

  constructor(nodes: Node[], edges: Edge[]) {
    this.nodes = nodes;
    this.edges = edges;
    
    // Initialize positions in a sphere
    nodes.forEach((node, i) => {
      const angle = (i / nodes.length) * Math.PI * 2;
      const radius = Math.sqrt(nodes.length) * 2;
      this.positions.set(node.id, new THREE.Vector3(
        Math.cos(angle) * radius,
        (Math.random() - 0.5) * 10,
        Math.sin(angle) * radius
      ));
      this.velocities.set(node.id, new THREE.Vector3(0, 0, 0));
    });
  }

  step(iterations = 1) {
    for (let i = 0; i < iterations; i++) {
      this.applyForces();
      this.updatePositions();
    }
  }

  private applyForces() {
    const strength = 0.1;
    const repulsion = 50;
    const attraction = 1;

    // Repulsion between all nodes
    this.nodes.forEach(nodeA => {
      const posA = this.positions.get(nodeA.id)!;
      const velA = this.velocities.get(nodeA.id)!;

      this.nodes.forEach(nodeB => {
        if (nodeA.id === nodeB.id) return;

        const posB = this.positions.get(nodeB.id)!;
        const distance = posA.distanceTo(posB);
        
        if (distance > 0 && distance < repulsion) {
          const force = repulsion / (distance * distance);
          const direction = posA.clone().sub(posB).normalize();
          velA.add(direction.multiplyScalar(force * strength));
        }
      });
    });

    // Attraction along edges
    this.edges.forEach(edge => {
      const posA = this.positions.get(edge.source);
      const posB = this.positions.get(edge.target);
      const velA = this.velocities.get(edge.source);
      const velB = this.velocities.get(edge.target);

      if (posA && posB && velA && velB) {
        const distance = posA.distanceTo(posB);
        const force = distance * attraction * strength;
        const direction = posB.clone().sub(posA).normalize();

        velA.add(direction.multiplyScalar(force));
        velB.add(direction.multiplyScalar(-force));
      }
    });
  }

  private updatePositions() {
    const damping = 0.9;

    this.nodes.forEach(node => {
      const pos = this.positions.get(node.id)!;
      const vel = this.velocities.get(node.id)!;

      pos.add(vel);
      vel.multiplyScalar(damping);

      // Keep nodes in bounds
      const bound = 100;
      pos.x = Math.max(-bound, Math.min(bound, pos.x));
      pos.y = Math.max(-bound, Math.min(bound, pos.y));
      pos.z = Math.max(-bound, Math.min(bound, pos.z));
    });
  }

  getPositions(): Map<string, THREE.Vector3> {
    return this.positions;
  }
}

function NodeMesh({ 
  node, 
  position, 
  isSelected, 
  onClick 
}: { 
  node: Node; 
  position: THREE.Vector3; 
  isSelected: boolean;
  onClick: () => void;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  // Fixed node size - small and consistent
  const baseSize = 0.3;
  const selectedSize = 0.5;
  const nodeSize = isSelected ? selectedSize : baseSize;

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.position.copy(position);
    }
  });

  const getNodeColor = (node: Node, isSelected: boolean): string => {
    if (isSelected) return "#000000";
    if (node.group) {
      // Generate color based on group
      const hash = node.group.split('').reduce((a, b) => {
        a = ((a << 5) - a) + b.charCodeAt(0);
        return a & a;
      }, 0);
      const hue = Math.abs(hash) % 360;
      return `hsl(${hue}, 60%, 50%)`;
    }
    return "#666666";
  };

  return (
    <mesh
      ref={meshRef}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      scale={[nodeSize, nodeSize, nodeSize]}
    >
      <sphereGeometry args={[1, 16, 16]} />
      <meshStandardMaterial 
        color={getNodeColor(node, isSelected)}
        metalness={0}
        roughness={0.7}
      />
    </mesh>
  );
}

function EdgeMesh({ 
  startPos, 
  endPos 
}: { 
  startPos: THREE.Vector3; 
  endPos: THREE.Vector3;
}) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    if (meshRef.current) {
      const distance = startPos.distanceTo(endPos);
      const midpoint = startPos.clone().lerp(endPos, 0.5);
      
      meshRef.current.position.copy(midpoint);
      meshRef.current.lookAt(endPos);
      meshRef.current.scale.set(0.02, 0.02, distance);
    }
  });

  return (
    <mesh ref={meshRef}>
      <cylinderGeometry args={[1, 1, 1, 8]} />
      <meshStandardMaterial color="#cccccc" transparent opacity={0.6} />
    </mesh>
  );
}

function GraphScene({ 
  data, 
  selectedNodeId, 
  onNodeClick 
}: { 
  data: GraphData;
  selectedNodeId?: string;
  onNodeClick?: (nodeId: string) => void;
}) {
  const [simulation] = useState(() => new SimpleForceSimulation(data.nodes, data.edges));
  const [positions, setPositions] = useState(simulation.getPositions());

  useFrame(() => {
    simulation.step(1);
    setPositions(new Map(simulation.getPositions()));
  });

  return (
    <group>
      {/* Render edges */}
      {data.edges.map((edge, index) => {
        const startPos = positions.get(edge.source);
        const endPos = positions.get(edge.target);
        
        if (!startPos || !endPos) return null;

        return (
          <EdgeMesh
            key={`edge-${index}`}
            startPos={startPos}
            endPos={endPos}
          />
        );
      })}

      {/* Render nodes */}
      {data.nodes.map(node => {
        const position = positions.get(node.id);
        if (!position) return null;

        return (
          <NodeMesh
            key={node.id}
            node={node}
            position={position}
            isSelected={selectedNodeId === node.id}
            onClick={() => onNodeClick?.(node.id)}
          />
        );
      })}
    </group>
  );
}

export function Graph3D({ 
  data, 
  selectedNodeId, 
  onNodeClick 
}: Graph3DProps) {
  if (!data.nodes.length) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-50 rounded-lg">
        <p className="text-gray-500 text-sm">No data to display</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-white rounded-lg border border-gray-200 relative">
      {/* Loading indicator for large datasets */}
      {data.nodes.length > 100 && (
        <div className="absolute top-4 right-4 bg-black/80 text-white text-xs px-2 py-1 rounded z-10">
          {data.nodes.length} nodes
        </div>
      )}
      
      <Canvas
        camera={{ 
          position: [50, 50, 50], 
          fov: 60,
          near: 0.1,
          far: 1000
        }}
        style={{ background: '#ffffff' }}
      >
        <ambientLight intensity={0.4} />
        <directionalLight 
          position={[10, 10, 10]} 
          intensity={0.8}
          color="#ffffff"
        />
        
        <GraphScene 
          data={data}
          selectedNodeId={selectedNodeId}
          onNodeClick={onNodeClick}
        />
        
        <OrbitControls 
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={10}
          maxDistance={500}
          dampingFactor={0.05}
          enableDamping={true}
        />
      </Canvas>
    </div>
  );
}
