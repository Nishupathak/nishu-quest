import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { rocks, balls, ballX } from '../data/obstacles';

export default function Obstacles() {
  const refs = useRef([]);

  useFrame(({ clock }) => {
    balls.forEach((b, i) => {
      const mesh = refs.current[i];
      mesh.position.x = ballX(b, clock.elapsedTime);
      mesh.rotation.z = -mesh.position.x / 0.7;
    });
  });

  return (
    <>
      {rocks.map(([x, z]) => (
        <mesh key={`${x},${z}`} position={[x, 0.4, z]}>
          <dodecahedronGeometry args={[0.9]} />
          <meshStandardMaterial color="#8d93a1" flatShading />
        </mesh>
      ))}
      {balls.map((b, i) => (
        <mesh key={b.z} ref={(el) => (refs.current[i] = el)} position={[0, 0.7, b.z]}>
          <icosahedronGeometry args={[0.7, 1]} />
          <meshStandardMaterial color="#e5484d" flatShading />
        </mesh>
      ))}
    </>
  );
}