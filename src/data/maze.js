export const W = 15;
export const H = 19;
export const START = [1, 1];

export const levels = [
  { name: 'Graveyard', sky: '#05040d', wall: '#4a3a8c', floor: '#1b1836', enemy: '#d9e4ff', ghosts: [[7, 15]], speed: 1.4 },
  { name: 'Haunted Lab', sky: '#020d08', wall: '#1f6b52', floor: '#10261d', enemy: '#9dff6b', ghosts: [[7, 15], [13, 5]], speed: 1.6 },
  { name: 'Space Station', sky: '#030314', wall: '#3b5b8c', floor: '#141c2e', enemy: '#ff8ad8', ghosts: [[7, 15], [13, 5]], speed: 1.9 },
];

export const keySpots = [[5, 7], [9, 13], [3, 9], [11, 15], [1, 11]];
export const powers = [
  { type: 'torch', pos: [7, 9], color: '#ffffff' },
  { type: 'shield', pos: [3, 15], color: '#3db8ff' },
  { type: 'freeze', pos: [11, 3], color: '#8ff5ff' },
];

export function makeMaze(level) {
  let seed = 7 + level * 31;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const grid = Array.from({ length: H }, () => Array(W).fill(1));

  function carve(x, z) {
    grid[z][x] = 0;
    const dirs = [[2, 0], [-2, 0], [0, 2], [0, -2]].sort(() => random() - 0.5);
    for (const [dx, dz] of dirs) {
      const nx = x + dx, nz = z + dz;
      if (nx > 0 && nz > 0 && nx < W - 1 && nz < H - 1 && grid[nz][nx]) {
        grid[z + dz / 2][x + dx / 2] = 0;
        carve(nx, nz);
      }
    }
  }
  carve(1, 1);

  const spikes = [];
  for (let z = 1; z < H - 1; z++)
    for (let x = 1; x < W - 1; x++) {
      if ((x + z) % 2 && random() < 0.18) grid[z][x] = 0;
      if (!grid[z][x] && (x + z) % 2 && x + z > 6 && random() < 0.15) spikes.push([x, z]);
    }

  return { grid, spikes, isOpen: (x, z) => grid[z]?.[x] === 0 };
}