import { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import Game from './components/Game';
import Modal, { button } from './components/Modal';
import Results from './components/Results';
import { treasures } from './data/treasures';
import { characters } from './data/characters';
import { levels, keySpots, W, H } from './data/maze';
import { sounds } from './utils/sound';

const shuffle = (list) => [...list].sort(() => Math.random() - 0.5);

function PixelArt({ art, color }) {
  return (
    <svg viewBox="0 0 8 8" shapeRendering="crispEdges" className="mx-auto w-48">
      {art.flatMap((row, y) =>
        [...row].map((c, x) => c === '#' && <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={color} />)
      )}
    </svg>
  );
}

export default function App() {
  const [run, setRun] = useState(0);
  const [character, setCharacter] = useState(null);
  const [step, setStep] = useState(0);
  const [hasKey, setHasKey] = useState(false);
  const [lives, setLives] = useState(3);
  const [time, setTime] = useState(240);
  const [mistakes, setMistakes] = useState(0);
  const [options, setOptions] = useState(null);
  const [reveal, setReveal] = useState(null);
  const [scare, setScare] = useState(false);

  const treasure = treasures[step];
  const level = Math.min(Math.floor(step / 2), 2);
  const won = step === treasures.length;
  const over = won || lives <= 0 || time <= 0;
  const paused = !character || !!options || !!reveal || scare || over;
  const score = Math.max(0, step * 1000 - mistakes * 200 + (won ? lives * 500 + time * 10 : 0));
  const percent = Math.max(0, step * 20 - mistakes * 5);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setTime((t) => t - 1), 1000);
    return () => clearInterval(id);
  }, [paused]);

  useEffect(() => {
    if (!scare) return;
    const id = setTimeout(() => setScare(false), 800);
    return () => clearTimeout(id);
  }, [scare]);

  function choose(c) {
    sounds.start();
    setCharacter(c);
    setLives(c.lives);
  }

  function reach() {
    if (hasKey) return setOptions(shuffle(treasure.options));
    sounds.pick();
    setHasKey(true);
  }

  function answer(choice) {
    if (choice !== treasure.options[0]) {
      sounds.wrong();
      return setMistakes((m) => m + 1);
    }
    sounds.right();
    setOptions(null);
    setReveal(treasure);
    setHasKey(false);
    setStep((s) => s + 1);
  }

  function restart() {
    setRun((r) => r + 1);
    setCharacter(null);
    setStep(0); setHasKey(false); setTime(240); setMistakes(0); setLives(3);
    setOptions(null); setReveal(null);
  }

  return (
    <>
      <Canvas dpr={0.4} gl={{ antialias: false }} camera={{ fov: 55 }}>
        {character && (
          <Game
            key={`${run}-${level}`}
            level={level}
            character={character}
            paused={paused}
            target={treasure && (hasKey ? treasure.pos : keySpots[step])}
            isKey={!hasKey}
            onReach={reach}
            onHit={() => { setLives((l) => l - 1); setScare(true); }}
          />
        )}
      </Canvas>

      {character && !over && (
        <>
          <div className="fixed inset-x-3 top-3 flex justify-between border-2 border-cyan-300 bg-black/70 p-2 text-sm font-bold text-cyan-100">
            <span>{'♥'.repeat(lives)}</span>
            <span>{levels[level].name}: {hasKey ? 'open the chest' : 'find the key'} {step + 1}/5</span>
            <span>{time}s</span>
          </div>
          <canvas key={`${run}-${level}`} id="map" width={W} height={H}
            className="fixed right-3 top-16 w-20 border-2 border-cyan-300 bg-black" />
        </>
      )}

      {!character && (
        <Modal title="NISHU QUEST">
          <p>Grab each key, then open its chest. Diamonds give power-ups. Do not get caught.</p>
          {characters.map((c) => (
            <button key={c.name} className={button} onClick={() => choose(c)}>{c.name}: {c.perk}</button>
          ))}
        </Modal>
      )}

      {scare && <div className="fixed inset-0 z-20 flex animate-pulse items-center justify-center bg-red-950 text-[12rem]">👻</div>}

      {options && !over && (
        <Modal title={treasure.question}>
          {options.map((o) => (
            <button key={o} className={button} onClick={() => answer(o)}>{o}</button>
          ))}
          {mistakes > 0 && <p>Wrong tries: {mistakes}</p>}
        </Modal>
      )}

      {reveal && (
        <Modal title="Unlocked!">
          <PixelArt art={reveal.art} color={reveal.color} />
          <p>{reveal.caption}</p>
          <button className={button} onClick={() => setReveal(null)}>CONTINUE</button>
        </Modal>
      )}

      {over && !reveal && !scare && (
        <Results won={won} score={score} percent={percent} onRestart={restart} />
      )}
    </>
  );
}