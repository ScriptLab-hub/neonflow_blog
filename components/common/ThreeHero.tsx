import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sparkles, MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { motion, useScroll, useTransform } from 'framer-motion';

// Augment global JSX namespace
declare global {
  namespace JSX {
    interface IntrinsicElements {
      mesh: any;
      dodecahedronGeometry: any;
      ambientLight: any;
      pointLight: any;
      group: any;
    }
  }
}

// Augment React's JSX namespace for stricter setups
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      mesh: any;
      dodecahedronGeometry: any;
      ambientLight: any;
      pointLight: any;
      group: any;
    }
  }
}

const FloatingShape = ({ position, color }: { position: [number, number, number], color: string }) => {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.getElapsedTime() * 0.2;
      meshRef.current.rotation.y = state.clock.getElapsedTime() * 0.3;
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={1} floatIntensity={2}>
      <mesh ref={meshRef} position={position}>
        <dodecahedronGeometry args={[1.5, 0]} />
        <MeshDistortMaterial
          color={color}
          speed={2}
          distort={0.4}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>
    </Float>
  );
};

export const ThreeHero: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"]
  });

  // Parallax for text: moves down as user scrolls (slower than page)
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  return (
    <div ref={ref} className="h-[60vh] w-full relative -z-0 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#0D0D0D] z-10 pointer-events-none" />
      <Canvas camera={{ position: [0, 0, 10], fov: 45 }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <pointLight position={[-10, -10, -5]} intensity={0.5} color="#6366f1" />
        <spotLight position={[0, 10, 0]} angle={0.3} penumbra={1} intensity={0.5} color="#ec4899" />

        <group position={[-3, 0, 0]}>
          <FloatingShape position={[0, 0, 0]} color="#6366f1" />
        </group>
        <group position={[3, 1, -2]}>
          <FloatingShape position={[0, 0, 0]} color="#ec4899" />
        </group>

        <Sparkles count={50} scale={10} size={4} speed={0.4} opacity={0.5} color="#ffffff" />
      </Canvas>

      {/* HTML Overlay with Parallax */}
      <motion.div
        style={{ y, opacity }}
        className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none"
      >
        <div className="text-center px-4">
          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-5xl md:text-7xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary via-purple-500 to-secondary drop-shadow-2xl"
          >
            NeonFlow
          </motion.h1>
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="mt-4 text-xl text-gray-300 max-w-lg mx-auto"
          >
            Thoughts, stories, and ideas from the digital frontier.
          </motion.p>
        </div>
      </motion.div>
    </div>
  );
};