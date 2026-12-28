let ctx;
let humming = false;

const audio = () => {
  ctx ??= new AudioContext();
  ctx.resume();
  return ctx;
};

function tone(freq, delay = 0, length = 0.12, type = 'square') {
  const a = audio();
  const t = a.currentTime + delay;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.12, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + length);
  osc.connect(gain).connect(a.destination);
  osc.start(t);
  osc.stop(t + length);
}

function hum() {
  if (humming) return;
  humming = true;
  const a = audio();
  [55, 58].forEach((f) => {
    const osc = a.createOscillator();
    const gain = a.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = f;
    gain.gain.value = 0.015;
    osc.connect(gain).connect(a.destination);
    osc.start();
  });
}

export const sounds = {
  start: () => { hum(); tone(520); },
  jump: () => tone(380),
  pick: () => [880, 1175].forEach((f, i) => tone(f, i * 0.08)),
  hit: () => [90, 940, 700].forEach((f) => tone(f, 0, 0.7, 'sawtooth')),
  wrong: () => tone(160, 0, 0.3, 'sawtooth'),
  right: () => [523, 659, 784].forEach((f, i) => tone(f, i * 0.1)),
  heart: () => [0, 0.18].forEach((d) => tone(60, d, 0.15, 'sine')),
};