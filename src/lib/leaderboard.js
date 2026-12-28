import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const db = url && key ? createClient(url, key) : null;

export async function topScores() {
  if (!db) throw new Error('Leaderboard is not set up. Check .env.local');
  const { data, error } = await db
    .from('scores')
    .select('id, name, score')
    .order('score', { ascending: false })
    .limit(10);
  if (error) throw error;
  return data;
}

export async function addScore(name, score) {
  if (!db) throw new Error('Leaderboard is not set up. Check .env.local');
  const { error } = await db.from('scores').insert({ name, score });
  if (error) throw error;
}