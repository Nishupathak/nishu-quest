<div align="center">

![Nishu Quest](docs/banner.svg)

![React](https://img.shields.io/badge/React-20232a?style=for-the-badge&logo=react&logoColor=white) ![Three.js](https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=threedotjs&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-646cff?style=for-the-badge&logo=vite&logoColor=white) ![Tailwind](https://img.shields.io/badge/Tailwind-06b6d4?style=for-the-badge&logo=tailwindcss&logoColor=white) ![Supabase](https://img.shields.io/badge/Supabase-3ecf8e?style=for-the-badge&logo=supabase&logoColor=white)

### ▶️ [PLAY NOW](https://nishuquest.vercel.app/) ◀️

**Find the key. Open the chest. Learn a secret about me.**

</div>

---

## 👾 The problem

Introductions are boring. You read a bio, scroll past and forget it five seconds later.

## 🗝️ The quest

So I turned my introduction into a game. Every fact about me is locked in a chest, inside a haunted maze. To know me, you have to find the key, open the chest and answer the question.

| Boring intro | Nishu Quest |
|---|---|
| Read a bio | Explore a maze |
| Skim the facts | Unlock them one by one |
| Forget | Get a score and challenge your friends |

## 🎮 How to play

1. Choose your explorer.
2. Find the **green key**, then the **gold chest**.
3. Answer the question to reveal a pixel picture.
4. Clear all 5 chests before the 240 seconds run out.
5. Save your score and share your card.

| Action | Keyboard | Phone |
|---|---|---|
| Move | W A S D | Drag |
| Jump | Space | Jump button |

## 🧙 Explorers

| Name | Power |
|---|---|
| Male | Balanced |
| Female | Sees further |
| Ninja | Runs faster |
| Robot | One extra life |

## ☠️ Dangers and 💎 power-ups

- **Ghosts** hunt you. Your heartbeat warns you when one is near.
- **Spikes** rise and fall. Time your jump.
- **Torch** (white) lights more of the maze.
- **Shield** (blue) blocks one hit.
- **Freeze** (pale cyan) stops the ghosts.

**Worlds:** Graveyard → Haunted Lab → Space Station

<details>
<summary><b>🚀 Run it yourself</b></summary>

```bash
npm install
npm run dev
```

Create a `.env.local` file:

```
VITE_SUPABASE_URL=your-project-url
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

Then run this in the Supabase SQL Editor:

```sql
create table public.scores (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 12),
  score int not null check (score between 0 and 10000),
  created_at timestamptz default now()
);

alter table public.scores enable row level security;
grant select, insert on public.scores to anon;

create policy "anyone can read" on public.scores for select to anon using (true);
create policy "anyone can add" on public.scores for insert to anon with check (true);
```

</details>

---

**Made by Nishu**, developer and AI engineer in the making.
Think you know me? **Prove it.** 👻
