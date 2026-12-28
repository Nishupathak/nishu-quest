import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import useControls from '../hooks/useControls';
import { rocks, balls, ballX } from '../data/obstacles';
import { sounds } from '../utils/sound';

function Ball({ position, size, color }) {
  return (
    <mesh position={position}>
      <sphereGeometry args={[size, 32, 32]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

export default function Player({ character: c, target, paused, onReach }) {
  const ref = useRef();
  const near = useRef(false);
  const speedY = useRef(0);
  const input = useControls();

  useFrame(({ camera, clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const { keys, x, z, jump } = input.current;
    input.current.jump = false;
    const p = ref.current.position;

    let mx = x + (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
    let mz = z + (keys.KeyS ? 1 : 0) - (keys.KeyW ? 1 : 0);
    const len = Math.hypot(mx, mz);
    if (len > 1) { mx /= len; mz /= len; }

    if (!paused) {
      if (len > 0.1) {
        p.x += mx * 7 * dt;
        p.z += mz * 7 * dt;
        ref.current.rotation.y = Math.atan2(mx, mz);
      }

      if (jump && p.y === 0) { speedY.current = 9; sounds.jump(); }
      speedY.current -= 22 * dt;
      p.y = Math.max(0, p.y + speedY.current * dt);
      if (p.y === 0) speedY.current = 0;

      const r = Math.hypot(p.x, p.z);
      if (r > 19) { p.x *= 19 / r; p.z *= 19 / r; }

      rocks.forEach(([rx, rz]) => {
        const d = Math.hypot(p.x - rx, p.z - rz);
        if (p.y < 0.9 && d < 1.3 && d > 0) {
          p.x = rx + ((p.x - rx) / d) * 1.3;
          p.z = rz + ((p.z - rz) / d) * 1.3;
        }
      });

      const hit = balls.some(
        (b) => p.y < 1.1 && Math.hypot(p.x - ballX(b, clock.elapsedTime), p.z - b.z) < 1.1
      );
      if (hit) { p.set(0, 0, 0); sounds.hit(); }
    }

    if (target) {
      const close = Math.hypot(p.x - target[0], p.z - target[1]) < 1.8;
      if (close && !near.current) onReach();
      near.current = close;
    }

    camera.position.set(p.x, 9, p.z + 11);
    camera.lookAt(p.x, 1, p.z);
  });

  return (
    <group ref={ref}>
      <RoundedBox args={[0.9, 1.1, 0.6]} radius={0.2} position={[0, 0.95, 0]}>
        <meshStandardMaterial color={c.body} />
      </RoundedBox>
      <Ball position={[0, 2, 0]} size={0.5} color={c.head} />
      <Ball position={[0, 2.2, -0.12]} size={0.52} color={c.top} />
      {c.bun && <Ball position={[0, 2.75, -0.15]} size={0.25} color={c.top} />}
      {c.antenna && <Ball position={[0, 2.95, -0.1]} size={0.14} color={c.eyes} />}
      <Ball position={[-0.17, 2, 0.47]} size={0.07} color={c.eyes} />
      <Ball position={[0.17, 2, 0.47]} size={0.07} color={c.eyes} />
      <Ball position={[-0.22, 0.25, 0]} size={0.22} color="#333355" />
      <Ball position={[0.22, 0.25, 0]} size={0.22} color="#333355" />
    </group>
  );
}