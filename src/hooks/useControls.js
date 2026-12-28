import { useEffect, useRef } from 'react';

const clamp = (v) => Math.max(-1, Math.min(1, v / 60));

export default function useControls() {
  const input = useRef({ keys: {}, x: 0, z: 0, jump: false });

  useEffect(() => {
    const c = input.current;
    let drag = null;
    const release = (e) => {
      if (drag?.id !== e.pointerId) return;
      drag = null;
      c.x = c.z = 0;
    };
    const events = {
      keydown: (e) => {
        c.keys[e.code] = true;
        if (e.code === 'Space' && !e.repeat) c.jump = true;
      },
      keyup: (e) => (c.keys[e.code] = false),
      pointerdown: (e) => {
        if (e.target.closest('[data-jump]')) c.jump = true;
        else if (!drag) drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
      },
      pointermove: (e) => {
        if (drag?.id !== e.pointerId) return;
        c.x = clamp(e.clientX - drag.x);
        c.z = clamp(e.clientY - drag.y);
      },
      pointerup: release,
      pointercancel: release,
    };
    Object.entries(events).forEach(([n, f]) => addEventListener(n, f));
    return () => Object.entries(events).forEach(([n, f]) => removeEventListener(n, f));
  }, []);

  return input;
}