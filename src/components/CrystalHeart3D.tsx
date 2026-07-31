"use client";

import React, { useRef, useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Float } from "@react-three/drei";
import * as THREE from "three";
import { motion, AnimatePresence } from "framer-motion";

// Sub-component: A single half of the heart
interface HeartHalfProps {
  side: "left" | "right";
  isOpen: boolean;
  beatScale: number;
}

function HeartHalf({ side, isOpen, beatScale }: HeartHalfProps) {
  const meshRef = useRef<THREE.Mesh | null>(null);

  // Generate the 3D geometry by drawing a 2D half-heart outline and extruding it
  const geometry = React.useMemo(() => {
    const shape = new THREE.Shape();
    
    // Scale and position factors to center it at (0, 0)
    if (side === "left") {
      shape.moveTo(0, 0.4);
      shape.bezierCurveTo(0, 0.4, -0.1, 0.9, -0.5, 0.9);
      shape.bezierCurveTo(-0.95, 0.9, -1.0, 0.45, -1.0, 0.25);
      shape.bezierCurveTo(-1.0, -0.1, -0.6, -0.5, 0, -1.0);
      shape.lineTo(0, 0.4); // Close flat on the Y axis
    } else {
      shape.moveTo(0, 0.4);
      shape.bezierCurveTo(0, 0.4, 0.1, 0.9, 0.5, 0.9);
      shape.bezierCurveTo(0.95, 0.9, 1.0, 0.45, 1.0, 0.25);
      shape.bezierCurveTo(1.0, -0.1, 0.6, -0.5, 0, -1.0);
      shape.lineTo(0, 0.4); // Close flat on the Y axis
    }

    const extrudeSettings = {
      depth: 0.3,
      bevelEnabled: true,
      bevelSegments: 8,
      steps: 1,
      bevelSize: 0.08,
      bevelThickness: 0.08,
    };

    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }, [side]);

  // Frame loop for opening animations and subtle beat reactions
  useFrame((state) => {
    if (!meshRef.current) return;
    
    const targetX = isOpen ? (side === "left" ? -0.85 : 0.85) : 0;
    const targetRotY = isOpen ? (side === "left" ? -0.4 : 0.4) : 0;
    const targetRotZ = isOpen ? (side === "left" ? 0.2 : -0.2) : 0;

    // Smooth interpolation (lerp)
    meshRef.current.position.x = THREE.MathUtils.lerp(meshRef.current.position.x, targetX, 0.08);
    meshRef.current.rotation.y = THREE.MathUtils.lerp(meshRef.current.rotation.y, targetRotY, 0.08);
    meshRef.current.rotation.z = THREE.MathUtils.lerp(meshRef.current.rotation.z, targetRotZ, 0.08);

    // Apply heartbeat scale
    const baseScale = 1.6;
    const scale = baseScale * beatScale;
    meshRef.current.scale.set(scale, scale, scale);
  });

  return (
    <mesh ref={meshRef} geometry={geometry}>
      <meshPhysicalMaterial
        color="#ff477e"
        emissive="#3a0010"
        roughness={0.08}
        metalness={0.1}
        clearcoat={1.0}
        clearcoatRoughness={0.1}
        transmission={0.9} // High transmission for glass feel
        thickness={0.8}
        ior={1.45} // Index of refraction of glass
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

// Sub-component: Floating particles behind the heart
function GlowParticles({ count = 40 }) {
  const pointsRef = useRef<THREE.Points | null>(null);

  const [positions, speeds] = React.useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 4;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 4;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 2;
      spd[i] = 0.2 + Math.random() * 0.4;
    }
    return [pos, spd];
  }, [count]);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const posAttr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
    
    for (let i = 0; i < count; i++) {
      // Float particles upwards
      posAttr.setY(i, posAttr.getY(i) + speeds[i] * 0.02);
      
      // Recycle particle if it goes too high
      if (posAttr.getY(i) > 2) {
        posAttr.setY(i, -2);
        posAttr.setX(i, (Math.random() - 0.5) * 3);
      }
    }
    posAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#ff7597"
        size={0.06}
        transparent
        opacity={0.6}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

interface CrystalHeart3DProps {
  isMusicPlaying: boolean;
}

export default function CrystalHeart3D({ isMusicPlaying }: CrystalHeart3DProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [beatScale, setBeatScale] = useState(1);
  const [mounted, setMounted] = useState(false);

  // Trigger heartbeats when music plays
  useEffect(() => {
    setMounted(true);
    if (!isMusicPlaying) return;

    let heartbeatTimer: any;
    
    // Heartbeat logic
    const pulse = () => {
      // First thump
      setBeatScale(1.18);
      setTimeout(() => setBeatScale(1), 160);

      // Second thump
      setTimeout(() => {
        setBeatScale(1.12);
        setTimeout(() => setBeatScale(1), 150);
      }, 280);

      heartbeatTimer = setTimeout(pulse, 1400); // 1.4s heartbeat loop (~85 BPM)
    };

    pulse();
    return () => clearTimeout(heartbeatTimer);
  }, [isMusicPlaying]);

  const handleHeartClick = () => {
    setIsOpen(!isOpen);
  };

  if (!mounted) {
    return (
      <div className="w-full h-[400px] flex items-center justify-center text-white/50">
        Loading 3D Heart...
      </div>
    );
  }

  return (
    <div className="relative w-full h-[500px] flex items-center justify-center select-none cursor-pointer">
      <Canvas camera={{ position: [0, 0, 3.5], fov: 60 }} className="w-full h-full">
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1.5} color="#fff" />
        <pointLight position={[-10, -10, -5]} intensity={0.5} color="#ff7597" />
        <directionalLight position={[0, 5, 2]} intensity={1} color="#ff7597" />
        
        <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.3}>
          <group onClick={handleHeartClick}>
            <HeartHalf side="left" isOpen={isOpen} beatScale={beatScale} />
            <HeartHalf side="right" isOpen={isOpen} beatScale={beatScale} />
          </group>
        </Float>
        
        <GlowParticles count={40} />
        <OrbitControls enableZoom={false} enablePan={false} maxPolarAngle={Math.PI / 1.8} minPolarAngle={Math.PI / 2.2} />
      </Canvas>

      {/* HTML overlay fading in on click */}
      <div className="absolute inset-x-0 bottom-4 pointer-events-none flex flex-col items-center justify-center">
        <AnimatePresence>
          {!isOpen && (
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-xs text-primary-pink/80 uppercase tracking-widest bg-black/40 backdrop-blur-md px-4 py-2 rounded-full border border-white/5 cursor-pointer pointer-events-auto"
              onClick={handleHeartClick}
            >
              Click Heart to Crack Open
            </motion.p>
          )}
          
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: -15 }}
              transition={{ type: "spring", stiffness: 120, damping: 14 }}
              className="flex flex-col items-center gap-1 bg-black/60 backdrop-blur-lg px-6 py-4 rounded-2xl border border-primary-pink/20 shadow-2xl max-w-[280px] pointer-events-auto"
              onClick={handleHeartClick}
            >
              <h3 className="font-serif text-2xl text-primary-pink font-bold glow-pink">
                I Love You Priii ❤️
              </h3>
              <p className="text-[10px] text-white/60 text-center tracking-wide leading-relaxed">
                You are the crystal core of my heart. Pure, shining, and mine forever.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
