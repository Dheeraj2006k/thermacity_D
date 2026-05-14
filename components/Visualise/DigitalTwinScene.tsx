import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree, ThreeElements } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Grid, Stars, Edges, Text } from '@react-three/drei';
import * as THREE from 'three';

// Fix for JSX intrinsic element errors in TypeScript for React Three Fiber core elements.
// Augmenting React.JSX.IntrinsicElements ensures that host elements like <mesh /> are recognized.
declare global {
  namespace React {
    namespace JSX {
      interface IntrinsicElements extends ThreeElements {}
    }
  }
}

interface DigitalTwinSceneProps {
  isRotateMode: boolean;
  onSelect: (ids: string[]) => void;
  selectedIds: string[];
  mitigationState: any;
}

const Building = ({ id, position, size, isSelected, onClick, mitigation }: any) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const color = mitigation?.color || (isSelected ? '#3b82f6' : hovered ? '#4b5563' : '#1f2937');

  return (
    // React Three Fiber uses lowercase tags to represent Three.js classes
    <mesh 
      position={position} 
      onClick={(e: any) => { e.stopPropagation(); onClick(id); }}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
      ref={meshRef}
    >
      <boxGeometry args={size as [number, number, number]} />
      <meshStandardMaterial 
        color={color} 
        emissive={color} 
        emissiveIntensity={isSelected ? 0.3 : 0} 
        roughness={0.2}
      />
      <Edges color={isSelected ? "#60a5fa" : "#374151"} />
    </mesh>
  );
};

const City = ({ onSelect, selectedIds, mitigationState }: any) => {
  const buildings = useMemo(() => {
    const arr = [];
    const gridSize = 10;
    const spacing = 1.8;
    for (let x = -gridSize; x < gridSize; x++) {
      for (let z = -gridSize; z < gridSize; z++) {
        if (Math.random() > 0.3) {
          const h = Math.random() * 4 + 1;
          arr.push({
            id: `b-${x}-${z}`,
            position: [x * spacing, h / 2, z * spacing] as [number, number, number],
            size: [1.2, h, 1.2] as [number, number, number]
          });
        }
      }
    }
    return arr;
  }, []);

  const handleBuildingClick = (id: string) => {
    onSelect((prev: string[]) => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  return (
    <group>
      {buildings.map(b => (
        <Building 
          key={b.id} 
          {...b} 
          isSelected={selectedIds.includes(b.id)} 
          onClick={handleBuildingClick}
          mitigation={mitigationState[b.id]}
        />
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial color="#020617" roughness={0.8} />
      </mesh>
    </group>
  );
};

const SelectionBox = ({ onSelect, active }: { onSelect: (ids: string[]) => void, active: boolean }) => {
  const { camera, scene, size, gl } = useThree();
  const [start, setStart] = useState<[number, number] | null>(null);
  const [end, setEnd] = useState<[number, number] | null>(null);

  useEffect(() => {
    if (active) return;
    const handleDown = (e: MouseEvent) => setStart([e.clientX, e.clientY]);
    const handleUp = (e: MouseEvent) => {
      if (start && end) {
        // Frustum selection logic (simplified for prototype)
        console.log("Selection Rect:", start, end);
      }
      setStart(null);
      setEnd(null);
    };
    const handleMove = (e: MouseEvent) => {
      if (start) setEnd([e.clientX, e.clientY]);
    };

    window.addEventListener('mousedown', handleDown);
    window.addEventListener('mouseup', handleUp);
    window.addEventListener('mousemove', handleMove);
    return () => {
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
      window.removeEventListener('mousemove', handleMove);
    };
  }, [start, end, active]);

  return null;
};

const DigitalTwinScene: React.FC<DigitalTwinSceneProps> = ({ isRotateMode, onSelect, selectedIds, mitigationState }) => {
  return (
    <Canvas shadows className="w-full h-full">
      <PerspectiveCamera makeDefault position={[30, 30, 30]} fov={45} />
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 20, 10]} intensity={1} castShadow />
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      
      <City onSelect={onSelect} selectedIds={selectedIds} mitigationState={mitigationState} />
      
      <Grid 
        infiniteGrid 
        fadeDistance={50} 
        fadeStrength={5} 
        cellSize={1} 
        sectionSize={5} 
        sectionColor="#1e293b" 
        cellColor="#0f172a" 
      />
      
      <OrbitControls 
        enabled={isRotateMode} 
        makeDefault 
        maxPolarAngle={Math.PI / 2.1} 
        minDistance={10} 
        maxDistance={100} 
      />
      
      <SelectionBox active={isRotateMode} onSelect={onSelect} />
    </Canvas>
  );
};

export default DigitalTwinScene;