export const rocks = [
  [-5, -3], [5, -3], [4, 3], [-4, 3], [0, -9], [-8, 0], [8, 1],
];

export const balls = [
  { z: -6, speed: 1.1, range: 9 },
  { z: 6, speed: 1.5, range: 9 },
];

export const ballX = (ball, time) => Math.sin(time * ball.speed) * ball.range;