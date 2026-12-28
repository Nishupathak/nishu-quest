import { useEffect, useState } from 'react';
import Modal, { button } from './Modal';
import { topScores, addScore } from '../lib/leaderboard';
import { shareCard } from '../utils/shareCard';

export default function Results({ won, score, percent, onRestart }) {
  const [name, setName] = useState('');
  const [status, setStatus] = useState('idle');
  const [scores, setScores] = useState(null);
  const [error, setError] = useState('');
  const player = name.trim() || 'Player';

  const refresh = () =>
    topScores().then(setScores).catch((e) => setError(e.message));

  useEffect(() => { refresh(); }, []);

  async function save() {
    setStatus('saving');
    setError('');
    try {
      await addScore(player, score);
      setStatus('saved');
      await refresh();
    } catch (e) {
      setStatus('idle');
      setError(e.message);
    }
  }

  return (
    <Modal title={won ? 'YOU ESCAPED!' : 'GAME OVER'}>
      <p className="text-4xl font-bold">{score}</p>
      <p>You know Nishu {percent}%</p>

      <div className="border-2 border-fuchsia-500 p-2">
        <h3 className="font-bold text-yellow-300">LEADERBOARD</h3>
        {!scores && !error && <p>Loading…</p>}
        {scores?.length === 0 && <p>No scores found.</p>}
        <ol className="max-h-40 overflow-y-auto">
          {scores?.map((s, i) => <li key={s.id}>{i + 1}. {s.name}: {s.score}</li>)}
        </ol>
      </div>

      <input value={name} onChange={(e) => setName(e.target.value)} maxLength={12} placeholder="Your name"
        className="w-full border-2 border-cyan-300 bg-black p-2 text-center" />
      <button className={button} onClick={save} disabled={status !== 'idle'}>
        {status === 'saved' ? 'SAVED' : status === 'saving' ? 'SAVING…' : 'SAVE SCORE'}
      </button>
      <button className={button} onClick={() => shareCard({ name: player, score, percent, won })}>
        SHARE MY CARD
      </button>
      {error && <p className="text-red-400">{error}</p>}
      <button className={button} onClick={onRestart}>PLAY AGAIN</button>
    </Modal>
  );
}