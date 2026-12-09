// Standalone smoke test: can this machine render WebGL (three.js) inside Remotion's headless Chrome,
// and how fast? Not part of the episode registry — a throwaway entry point.
//   npx remotion still src/test3d/index.ts Test3D out/test3d.png --frame=30 --gl=angle
import React from 'react';
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from 'remotion';
import { ThreeCanvas } from '@remotion/three';

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const rot = (f / 60) * Math.PI * 2;
  return (
    <>
      <ambientLight intensity={0.45} />
      <directionalLight position={[4, 6, 3]} intensity={1.5} castShadow shadow-mapSize={1024} />
      <mesh rotation={[0.2, rot, 0]} castShadow>
        <boxGeometry args={[1.2, 1.2, 1.2]} />
        <meshStandardMaterial color="#FF5A4E" roughness={0.32} metalness={0.15} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.8, 0]} receiveShadow>
        <planeGeometry args={[8, 8]} />
        <meshStandardMaterial color="#222233" roughness={0.9} />
      </mesh>
    </>
  );
};

const Test: React.FC = () => (
  <AbsoluteFill style={{ background: '#0E0C1E' }}>
    <ThreeCanvas width={1080} height={1920} camera={{ position: [0, 1.2, 4], fov: 40 }} shadows>
      <Scene />
    </ThreeCanvas>
  </AbsoluteFill>
);

const Root: React.FC = () => (
  <Composition id="Test3D" component={Test} durationInFrames={60} fps={30} width={1080} height={1920} />
);

registerRoot(Root);
