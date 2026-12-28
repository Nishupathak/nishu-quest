import { Float } from '@react-three/drei';
import Obstacles from './Obstacles';

export default function World({ target, theme }) {
  return (
    <>
      <color attach="background" args={[theme.sky]} />
      <fog attach="fog" args={[theme.sky, 25, 60]} />
      <ambientLight intensity={1} />
      <directionalLight position={[10, 15, 8]} intensity={1.5} />
      <Obstacles />

      <mesh position={[0, -1, 0]}>
        <cylinderGeometry args={[20, 17, 2, 64]} />
        <meshStandardMaterial color={theme.ground} />
      </mesh>

      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        return (
          <group key={i} position={[Math.cos(a) * 17, 0, Math.sin(a) * 17]}>
            <mesh position={[0, 0.6, 0]}>
              <cylinderGeometry args={[0.25, 0.35, 1.2]} />
              <meshStandardMaterial color="#8a5a36" />
            </mesh>
            <mesh position={[0, 2.4, 0]}>
              <coneGeometry args={[1.3, 2.8, 8]} />
              <meshStandardMaterial color={theme.tree} />
            </mesh>
          </group>
        );
      })}

      {target && (
        <group position={[target[0], 0, target[1]]}>
          <mesh position={[0, 0.5, 0]}>
            <boxGeometry args={[1.5, 1, 1]} />
            <meshStandardMaterial color="#a8642a" />
          </mesh>
          <Float speed={4} floatIntensity={1.5}>
            <mesh position={[0, 2.5, 0]}>
              <octahedronGeometry args={[0.6]} />
              <meshStandardMaterial color="#ffc933" emissive="#a87900" />
            </mesh>
          </Float>
        </group>
      )}
    </>
  );
}