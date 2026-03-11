"use client";

import { useRef, useState, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Environment, Html, PerspectiveCamera } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";
import { Roller } from "@/lib/mock-api";
import { ActiveSimulation } from "@/hooks/useLiveRollers";
import { cn } from "@/lib/utils";
import { Activity, Thermometer, Clock, ShieldAlert } from "lucide-react";

interface DigitalTwin3DProps {
  rollers: Roller[];
  activeId: string;
  onRollerSelect: (id: string) => void;
  activeSimulation?: ActiveSimulation | null;
}

function CascadePulse() {
  const pulseRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (pulseRef.current) {
       // Frame box is 4 units wide. Local coordinates inside the connector group: -2 to 2.
       // We move it from -2.0 to +2.0 and loop
       pulseRef.current.position.x = ((state.clock.elapsedTime * 6) % 4) - 2;
    }
  });

  return (
    <mesh ref={pulseRef} position={[0, 0, 0]}>
      <boxGeometry args={[1.2, 0.4, 0.7]} />
      <meshStandardMaterial color="#f97316" emissive="#f97316" emissiveIntensity={4.0} toneMapped={false} />
    </mesh>
  );
}

function Roller3D({ roller, position, isActive, onClick, trackSpeed, cascadeActive }: { 
  roller: Roller, 
  position: [number, number, number], 
  isActive: boolean,
  onClick: () => void,
  trackSpeed: number,
  cascadeActive: boolean,
  activeSimulation?: ActiveSimulation | null
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);
  const [hovered, setHovered] = useState(false);

  // Math references for frame animations without React state spanning
  const timeInfo = useRef({ time: 0 });

  const latestTemp = roller.temperature[roller.temperature.length - 1] || 0;
  const latestVib = roller.vibration[roller.vibration.length - 1] || 0;
  
  const isSimulating = activeSimulation?.rollerId === roller.id;
  const simType = activeSimulation?.type;
  
  // Status Colors (Base Material)
  const targetColor = useMemo(() => {
    switch(roller.status) {
      case 'critical': return new THREE.Color("#ef4444"); // Red
      case 'warning': return new THREE.Color("#eab308"); // Yellow
      case 'propagated risk': return new THREE.Color("#f97316"); // Orange
      default: return isActive ? new THREE.Color("#3b82f6") : new THREE.Color("#2dd4bf"); // Blue/Green
    }
  }, [roller.status, isActive]);

  // Heat Map Emission Colors
  const heatColor = useMemo(() => {
    if (latestTemp > 520) return new THREE.Color("#ef4444"); // Red Heat Glow
    if (latestTemp >= 500) return new THREE.Color("#eab308"); // Yellow
    if (latestTemp >= 450) return new THREE.Color("#22c55e"); // Green
    return new THREE.Color("#3b82f6"); // Cool Blue
  }, [latestTemp]);

  useFrame((state, delta) => {
    timeInfo.current.time += delta;

    if (meshRef.current) {
      // 1. Base Conveyor Rotation (Based on real simulated Rpm)
      const baseRpm = roller.speed[roller.speed.length - 1] || 120;
      meshRef.current.rotation.x += (baseRpm / 60) * delta;

      // 2. Physics Animations based on Status
      let offsetX = 0;
      let offsetY = 0;
      let offsetZ = 0;

      if (roller.status === "critical") {
        // Violent shaking scaling with vibration severity
        const shakeIntensity = 0.5 + (latestVib * 2);
        offsetX = (Math.random() - 0.5) * shakeIntensity;
        offsetY = (Math.random() - 0.5) * shakeIntensity;
        offsetZ = (Math.random() - 0.5) * shakeIntensity;
      } else if (roller.status === "warning") {
        // Moderate jitter
        const shakeIntensity = 0.2 + (latestVib);
        offsetX = (Math.random() - 0.5) * shakeIntensity;
        offsetY = (Math.random() - 0.5) * shakeIntensity;
      } else if (roller.status === "propagated risk") {
        // Smooth sine wave ripple effect for cascade physics
        offsetY = Math.sin(timeInfo.current.time * 5) * 0.3;
        offsetX = Math.cos(timeInfo.current.time * 3) * 0.1;
      }

      // Override physics with explicit Simulation Forces
      if (isSimulating) {
        if (simType === 'vibration') {
          offsetX += (Math.random() - 0.5) * 2;
          offsetY += (Math.random() - 0.5) * 2;
        } else if (simType === 'wear') {
          offsetX += (Math.random() - 0.5) * 0.5;
        }
      }

      // Smooth position interpolation back to base vs physics offset
      meshRef.current.position.x = THREE.MathUtils.lerp(meshRef.current.position.x, position[0] + offsetX, 0.2);
      meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, position[1] + offsetY, 0.2);
      meshRef.current.position.z = THREE.MathUtils.lerp(meshRef.current.position.z, position[2] + offsetZ, 0.2);
    }

    if (materialRef.current) {
      // Base color always targets state
      materialRef.current.color.lerp(targetColor, 0.1);

      if (isSimulating) {
         // Force Extreme Simulation Shaders through Bloom Thresholds
         if (simType === 'overheating') {
             materialRef.current.emissiveIntensity = THREE.MathUtils.lerp(materialRef.current.emissiveIntensity, 5.0, 0.2);
             materialRef.current.emissive.lerp(new THREE.Color("#f97316"), 0.2);
         } else if (simType === 'vibration') {
             materialRef.current.emissiveIntensity = THREE.MathUtils.lerp(materialRef.current.emissiveIntensity, 3.0, 0.2);
             materialRef.current.emissive.lerp(new THREE.Color("#ef4444"), 0.2);
         } else if (simType === 'misalignment') {
             const flicker = Math.random() > 0.5 ? 0.2 : 2.5;
             materialRef.current.emissiveIntensity = flicker;
             materialRef.current.emissive.lerp(new THREE.Color("#a855f7"), 0.5);
         } else {
             // Wear
             materialRef.current.emissiveIntensity = THREE.MathUtils.lerp(materialRef.current.emissiveIntensity, 1.5, 0.2);
             materialRef.current.emissive.lerp(new THREE.Color("#eab308"), 0.2);
         }
      } else {
         // Standard Heat Emission Glow mappings
         materialRef.current.emissive.lerp(heatColor, 0.1);
         
         const isOverheated = latestTemp > 520;
         
         if (isOverheated) {
            // Aggressive thermal pulse when overheated
            const heatPulse = (Math.sin(timeInfo.current.time * 8) + 1) / 2;
            materialRef.current.emissiveIntensity = THREE.MathUtils.lerp(
                materialRef.current.emissiveIntensity, 
                2.5 + heatPulse * 2.5, 
                0.1
            );
         } else {
            // Base ambient thermal glow mappings based on physical temperature load
            let targetEmission = 0.5; // Cool blue
            if (latestTemp >= 450) targetEmission = 0.8;
            if (latestTemp >= 500) targetEmission = 1.2;
            
            materialRef.current.emissiveIntensity = THREE.MathUtils.lerp(
                materialRef.current.emissiveIntensity,
                targetEmission,
                0.1
            );
         }
      }
    }
  });

  return (
    <group position={position} onClick={onClick}>
      <mesh 
        ref={meshRef} 
        rotation={[0, 0, Math.PI / 2]} 
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer'; }}
        onPointerOut={(e) => { setHovered(false); document.body.style.cursor = 'auto'; }}
      >
        <cylinderGeometry args={[1.5, 1.5, 5, 32]} />
        <meshStandardMaterial 
          ref={materialRef}
          color={targetColor}
          metalness={0.8}
          roughness={0.2}
          wireframe={hovered && isActive}
        />
        
        {/* Hardware details - end caps */}
        <mesh position={[0, 2.55, 0]}>
          <cylinderGeometry args={[1.2, 1.2, 0.2, 32]} />
          <meshStandardMaterial color="#333" metalness={0.9} roughness={0.1} />
        </mesh>
        <mesh position={[0, -2.55, 0]}>
          <cylinderGeometry args={[1.2, 1.2, 0.2, 32]} />
          <meshStandardMaterial color="#333" metalness={0.9} roughness={0.1} />
        </mesh>
      </mesh>

      {/* 3D Connecting Frame Structure pointing Downstream */}
      {position[0] < 20 && (
        <group position={[3, -2, 0]}>
          <mesh>
            <boxGeometry args={[4, 0.2, 0.5]} />
            <meshStandardMaterial 
              color="#222" 
              metalness={0.5} 
              emissive={roller.status === "propagated risk" ? new THREE.Color("#f97316") : new THREE.Color("#000")}
              emissiveIntensity={roller.status === "propagated risk" ? 0.5 : 0} 
            />
          </mesh>
          {/* Animated Cascade Pulse */}
          {cascadeActive && <CascadePulse />}
        </group>
      )}

      {/* Hover Tooltip Overlay */}
      {hovered && (
        <Html position={[0, 3, 0]} center className="pointer-events-none z-50">
          <div className="bg-background/95 border border-white/20 p-4 rounded-xl shadow-2xl backdrop-blur-md w-64 transform -translate-y-full">
            <div className="flex items-center justify-between mb-3 border-b border-white/10 pb-2">
              <span className="font-headline font-bold text-white tracking-widest">{roller.id}</span>
              <span className={cn(
                "text-[10px] uppercase font-headline tracking-widest px-2 py-0.5 rounded",
                roller.status === 'critical' ? 'bg-red-500/20 text-red-500' :
                roller.status === 'warning' ? 'bg-yellow-500/20 text-yellow-500' :
                roller.status === 'propagated risk' ? 'bg-orange-500/20 text-orange-500' :
                'bg-green-500/20 text-green-500'
              )}>
                {roller.status}
              </span>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-muted-foreground flex items-center gap-2"><Thermometer className="w-3 h-3"/> Temp</span>
                <span className={latestTemp > 150 ? "text-red-400 font-bold" : "text-white"}>{latestTemp.toFixed(1)}°C</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-muted-foreground flex items-center gap-2"><Activity className="w-3 h-3"/> Vibration</span>
                <span className={latestVib > 0.3 ? "text-red-400 font-bold" : "text-white"}>{latestVib.toFixed(3)}g</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-muted-foreground flex items-center gap-2"><Clock className="w-3 h-3"/> RUL</span>
                <span className={roller.rul < 24 ? "text-red-400 font-bold" : "text-white"}>{Math.ceil(roller.rul)} hrs</span>
              </div>
              <div className="flex justify-between items-center text-xs pt-1 border-t border-white/5">
                <span className="text-muted-foreground flex items-center gap-2"><ShieldAlert className="w-3 h-3"/> ML Score</span>
                <span className="text-primary font-bold">{Math.round((roller.rul / 500) * 100)}%</span>
              </div>
            </div>
            
            {/* Conditional Warning Tooltip for Propagated Risk */}
            {roller.status === "propagated risk" && (
                <div className="mt-2 bg-orange-500/10 border border-orange-500/30 text-orange-400 text-[10px] p-1.5 rounded text-center tracking-widest font-headline uppercase animate-pulse">
                    Upstream Failure Propagation Detected
                </div>
            )}
          </div>
        </Html>
      )}
    </group>
  );
}

export function DigitalTwin3D({ rollers, activeId, onRollerSelect, activeSimulation }: DigitalTwin3DProps) {
  if (!rollers || rollers.length === 0) return null;

  const firstCriticalIndex = rollers.findIndex(r => r.status === 'critical');

  return (
    <div className="w-full h-[400px] glass-card border-white/5 relative overflow-hidden rounded-xl bg-black/50">
      
      {/* Overlay UI Layer */}
      <div className="absolute top-4 left-4 z-10">
        <h3 className="text-[12px] font-headline font-bold uppercase tracking-[0.2em] text-primary">
          Digital Twin Engine
        </h3>
        <p className="text-[10px] uppercase font-headline text-muted-foreground tracking-widest mt-1">
          Interactive 3D ML Topology Viewer
        </p>
      </div>

      <div className="absolute top-4 right-4 z-10 flex flex-col items-end gap-2 text-[10px] font-headline uppercase tracking-wider">
        <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-green-500" /> Healthy Orbit</span>
        <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-yellow-500" /> Warning Jitter</span>
        <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" /> Critical Seizure</span>
        <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-orange-500 shadow-[0_0_10px_#f97316]" /> Propagated Cascade Flow</span>
      </div>

      {/* 3D Canvas Layer */}
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[0, 8, 20]} fov={45} />
        <OrbitControls 
          enablePan={false} 
          minPolarAngle={Math.PI / 4} 
          maxPolarAngle={Math.PI / 2.2}
          minDistance={10}
          maxDistance={30}
        />
        
        {/* Lights */}
        <ambientLight intensity={0.2} />
        <directionalLight 
          position={[10, 20, 10]} 
          intensity={1} 
          castShadow 
          shadow-mapSize={[1024, 1024]} 
        />
        <pointLight position={[-10, 5, -10]} intensity={0.5} color="#3b82f6" />
        <pointLight position={[10, -5, 10]} intensity={0.3} color="#f97316" />

        {/* Environment map for realistic metal reflections */}
        <Environment preset="city" />

        {/* Origin Offset Group */}
        <group position={[-12, 0, 0]}>
          {rollers.map((roller, idx) => {
            const spacing = 6;
            const xPos = idx * spacing;
            const cascadeActive = firstCriticalIndex !== -1 && idx >= firstCriticalIndex && idx < rollers.length - 1;
            
            return (
              <Roller3D 
                key={roller.id}
                roller={roller}
                position={[xPos, 0, 0]}
                isActive={activeId === roller.id}
                onClick={() => onRollerSelect(roller.id)}
                trackSpeed={roller.speed[roller.speed.length - 1] || 120}
                cascadeActive={cascadeActive}
                activeSimulation={activeSimulation}
              />
            );
          })}
        </group>

        {/* Background Grid Floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -4, 0]} receiveShadow>
          <planeGeometry args={[100, 100]} />
          <meshStandardMaterial color="#050505" />
        </mesh>
        <gridHelper args={[100, 50, '#3b82f6', '#111']} position={[0, -3.9, 0]} />

        {/* Post Processing Real Shader Glow (Bloom) */}
        <EffectComposer disableNormalPass>
           <Bloom 
             luminanceThreshold={1.5} 
             mipmapBlur 
             intensity={2.0} 
             radius={0.8}
           />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
