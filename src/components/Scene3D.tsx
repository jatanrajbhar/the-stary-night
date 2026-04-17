import { Canvas } from '@react-three/fiber';
import { Float, MeshDistortMaterial } from '@react-three/drei';
import { Suspense } from 'react';

function AnimatedSphere() {
  return (
    <Float speed={2} rotationIntensity={1.5} floatIntensity={2}>
      <mesh scale={1.8}>
        <icosahedronGeometry args={[1, 1]} />
        <MeshDistortMaterial
          color="#38bdf8"
          emissive="#0ea5e9"
          emissiveIntensity={0.8}
          roughness={0.1}
          metalness={0.3}
          distort={0.3}
          speed={2}
          wireframe
          transparent
          opacity={0.9}
        />
      </mesh>
    </Float>
  );
}

function SmallOrb({ position }: { position: [number, number, number] }) {
  return (
    <Float speed={3} rotationIntensity={2} floatIntensity={1.5}>
      <mesh position={position} scale={0.3}>
        <octahedronGeometry args={[1, 0]} />
        <MeshDistortMaterial
          color="#7dd3fc"
          emissive="#38bdf8"
          emissiveIntensity={0.6}
          roughness={0.2}
          metalness={0.3}
          distort={0.2}
          speed={3}
          wireframe
          opacity={0.75}
          transparent
        />
      </mesh>
    </Float>
  );
}

export default function Scene3D() {
  return (
    <div className="absolute inset-0">
      <Canvas
        camera={{ position: [0, 0, 5], fov: 45 }}
        gl={{ alpha: true, antialias: true }}
        style={{ background: 'transparent' }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={1.5} />
          <pointLight position={[5, 5, 5]} intensity={3} color="#ffffff" />
          <pointLight position={[-5, -5, 5]} intensity={2} color="#38bdf8" />
          <AnimatedSphere />
          <SmallOrb position={[3, 1, -2]} />
          <SmallOrb position={[-2.5, -1.5, -1]} />
        </Suspense>
      </Canvas>
    </div>
  );
}
