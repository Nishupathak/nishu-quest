import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import useControls from '../hooks/useControls';
import { W, H, START, levels, powers, makeMaze } from '../data/maze';
import { sounds } from '../utils/sound';

const newGhost = ([x, z]) => ({ x, z, tx: x, tz: z, px: x, pz: z });

function moveGhost(g, step, player, isOpen) {
  const dx = g.tx - g.x, dz = g.tz - g.z, d = Math.hypot(dx, dz);
  if (d > step) {
    g.x += (dx / d) * step;
    g.z += (dz / d) * step;
    return;
  }
  g.x = g.tx;
  g.z = g.tz;
  let next = [[1, 0], [-1, 0], [0, 1], [0, -1]]
    .map(([a, b]) => [g.x + a, g.z + b])
    .filter(([a, b]) => isOpen(a, b));
  const forward = next.filter(([a, b]) => a !== g.px || b !== g.pz);
  if (forward.length) next = forward;
  const dist = ([a, b]) => Math.hypot(a - player.x, b - player.z);
  next.sort((a, b) => dist(a) - dist(b));
  const pick = Math.random() < 0.6 ? next[0] : next[Math.floor(Math.random() * next.length)];
  g.px = g.x;
  g.pz = g.z;
  [g.tx, g.tz] = pick;
}

export default function Game({ level, character, paused, target, isKey, onReach, onHit }) {
  const L = levels[level];
  const maze = useMemo(() => makeMaze(level), [level]);
  const input = useControls();
  const player = useRef();
  const lamp = useRef();
  const shieldRef = useRef();
  const ghostRefs = useRef([]);
  const spikeRefs = useRef([]);
  const powerRefs = useRef([]);
  const state = useRef({
    ghosts: L.ghosts.map(newGhost), time: 0, safe: 2, speedY: 0, beat: 0,
    near: false, torch: 0, freeze: 0, shield: false, taken: {},
  });

  useFrame(({ camera }, delta) => {
    const s = state.current;
    const dt = Math.min(delta, 0.05);
    const p = player.current.position;
    const { keys, x, z, jump } = input.current;
    input.current.jump = false;

    const free = (a, b) =>
      [[-0.28, -0.28], [0.28, -0.28], [-0.28, 0.28], [0.28, 0.28]]
        .every(([i, j]) => maze.isOpen(Math.round(a + i), Math.round(b + j)));

    if (!paused) {
      s.time += dt;
      s.safe -= dt;
      s.beat -= dt;
      s.torch -= dt;
      s.freeze -= dt;

      let mx = x + (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
      let mz = z + (keys.KeyS ? 1 : 0) - (keys.KeyW ? 1 : 0);
      const len = Math.hypot(mx, mz);
      if (len > 1) { mx /= len; mz /= len; }
      const nx = p.x + mx * character.speed * dt;
      if (free(nx, p.z)) p.x = nx;
      const nz = p.z + mz * character.speed * dt;
      if (free(p.x, nz)) p.z = nz;
      if (len > 0.1) player.current.rotation.y = Math.atan2(mx, mz);

      if (jump && p.y === 0) { s.speedY = 5; sounds.jump(); }
      s.speedY -= 14 * dt;
      p.y = Math.max(0, p.y + s.speedY * dt);

      powers.forEach(({ type, pos }, i) => {
        if (s.taken[type] || Math.hypot(p.x - pos[0], p.z - pos[1]) > 0.5) return;
        s.taken[type] = true;
        powerRefs.current[i].visible = false;
        if (type === 'torch') s.torch = 12;
        if (type === 'freeze') s.freeze = 6;
        if (type === 'shield') s.shield = true;
        sounds.pick();
      });

      const up = s.time % 2.6 < 1.1;
      let hurt = up && p.y < 0.25 &&
        maze.spikes.some(([a, b]) => Math.hypot(p.x - a, p.z - b) < 0.4);
      spikeRefs.current.forEach((m) => m && (m.position.y = up ? 0.2 : -0.3));

      let closest = 99;
      s.ghosts.forEach((g) => {
        if (s.freeze <= 0) moveGhost(g, L.speed * dt, p, maze.isOpen);
        const d = Math.hypot(p.x - g.x, p.z - g.z);
        closest = Math.min(closest, d);
        if (d < 0.55 && s.freeze <= 0) hurt = true;
      });
      if (closest < 3.5 && s.beat <= 0) { sounds.heart(); s.beat = 0.8; }

      if (hurt && s.safe <= 0) {
        s.safe = 2;
        if (s.shield) {
          s.shield = false;
          sounds.pick();
        } else {
          p.set(START[0], 0, START[1]);
          s.ghosts = L.ghosts.map(newGhost);
          sounds.hit();
          onHit();
        }
      }

      if (target) {
        const close = Math.hypot(p.x - target[0], p.z - target[1]) < 0.5;
        if (close && !s.near) onReach();
        s.near = close;
      }
    }

    s.ghosts.forEach((g, i) =>
      ghostRefs.current[i].position.set(g.x, 0.55 + Math.sin(s.time * 4 + i) * 0.1, g.z)
    );

    const flicker = Math.random() < 0.02 ? 0.4 : 1;
    lamp.current.intensity = (s.torch > 0 ? 30 : 14) * flicker;
    lamp.current.distance = character.light + (s.torch > 0 ? 7 : 0);
    shieldRef.current.visible = s.shield;

    camera.position.set(p.x, 7.5, p.z + 4.5);
    camera.lookAt(p.x, 0, p.z);

    // mini-map: reveal the cells around you
    const map = document.getElementById('map')?.getContext('2d');
    if (map) {
      const cx = Math.round(p.x), cz = Math.round(p.z);
      for (let b = cz - 2; b <= cz + 2; b++)
        for (let a = cx - 2; a <= cx + 2; a++) {
          if (a < 0 || b < 0 || a >= W || b >= H) continue;
          map.fillStyle = maze.grid[b][a] ? '#6d5bd0' : '#111';
          map.fillRect(a, b, 1, 1);
        }
      map.fillStyle = '#36d1c4';
      map.fillRect(cx, cz, 1, 1);
    }
  });

  return (
    <>
      <color attach="background" args={[L.sky]} />
      <fog attach="fog" args={[L.sky, 7, 17]} />
      <ambientLight intensity={0.25} color="#8877ff" />

      <mesh position={[7, -0.5, 9]}>
        <boxGeometry args={[W, 1, H]} />
        <meshStandardMaterial color={L.floor} />
      </mesh>

      {maze.grid.flatMap((row, z) =>
        row.map((wall, x) => wall ? (
          <mesh key={`${x}-${z}`} position={[x, 0.45, z]}>
            <boxGeometry args={[0.96, 0.9, 0.96]} />
            <meshStandardMaterial color={L.wall} />
          </mesh>
        ) : null)
      )}

      {maze.spikes.map(([x, z], i) => (
        <group key={`${x}-${z}`} position={[x, 0, z]}>
          <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.7, 0.7]} />
            <meshBasicMaterial color="#5a1030" />
          </mesh>
          <mesh ref={(el) => (spikeRefs.current[i] = el)} position={[0, -0.3, 0]}>
            <coneGeometry args={[0.3, 0.5, 4]} />
            <meshBasicMaterial color="#ff3b6b" />
          </mesh>
        </group>
      ))}

      {powers.map(({ type, pos, color }, i) => (
        <mesh key={type} ref={(el) => el && (powerRefs.current[i] = el)} position={[pos[0], 0.4, pos[1]]}>
          <octahedronGeometry args={[0.22]} />
          <meshBasicMaterial color={color} />
        </mesh>
      ))}

      <group ref={player} position={[START[0], 0, START[1]]}>
        <pointLight ref={lamp} position={[0, 1.6, 0]} color="#ffd9a0" />
        <mesh position={[0, 0.3, 0]}>
          <boxGeometry args={[0.4, 0.45, 0.3]} />
          <meshStandardMaterial color={character.body} />
        </mesh>
        <mesh position={[0, 0.72, 0]}>
          <boxGeometry args={[0.4, 0.36, 0.36]} />
          <meshStandardMaterial color={character.head} />
        </mesh>
        {[-0.09, 0.09].map((x) => (
          <mesh key={x} position={[x, 0.74, 0.19]}>
            <boxGeometry args={[0.07, 0.07, 0.02]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        ))}
        <mesh ref={shieldRef} position={[0, 0.5, 0]}>
          <sphereGeometry args={[0.55, 8, 6]} />
          <meshBasicMaterial color="#3db8ff" wireframe />
        </mesh>
      </group>

      {L.ghosts.map((_, i) => (
        <group key={i} ref={(el) => el && (ghostRefs.current[i] = el)}>
          <mesh>
            <capsuleGeometry args={[0.27, 0.3, 4, 8]} />
            <meshBasicMaterial color={L.enemy} transparent opacity={0.8} />
          </mesh>
          {[-0.1, 0.1].map((x) => (
            <mesh key={x} position={[x, 0.15, 0.27]}>
              <boxGeometry args={[0.09, 0.09, 0.05]} />
              <meshBasicMaterial color="#ff0033" />
            </mesh>
          ))}
        </group>
      ))}

      {target && (
        <group position={[target[0], 0, target[1]]}>
          <mesh position={[0, 0.35, 0]} rotation={[0, 0, isKey ? Math.PI / 4 : 0]}>
            {isKey ? <torusGeometry args={[0.2, 0.07, 6, 12]} /> : <boxGeometry args={[0.55, 0.4, 0.4]} />}
            <meshBasicMaterial color={isKey ? '#5dff9b' : '#ffc933'} />
          </mesh>
          <pointLight position={[0, 1, 0]} color={isKey ? '#5dff9b' : '#ffc933'} intensity={6} distance={4} />
        </group>
      )}
    </>
  );
}