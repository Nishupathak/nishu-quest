export function shareCard({ name, score, percent, won }) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const c = canvas.getContext('2d');

  c.fillStyle = '#0b0820';
  c.fillRect(0, 0, 1080, 1920);
  c.strokeStyle = '#d946ef';
  c.lineWidth = 24;
  c.strokeRect(60, 60, 960, 1800);
  c.textAlign = 'center';

  const write = (text, y, size, color = '#cffafe') => {
    c.fillStyle = color;
    c.font = `bold ${size}px "Courier New", monospace`;
    c.fillText(text, 540, y, 880);
  };

  write('NISHU QUEST', 320, 110, '#67e8f9');
  write(won ? 'I ESCAPED THE MAZE' : 'THE MAZE GOT ME', 460, 60);
  write(`${percent}%`, 850, 280, '#ffe14d');
  write('how well I know Nishu', 960, 56);
  write(name, 1250, 80);
  write(`Score: ${score}`, 1370, 72);
  write('Can you beat me?', 1680, 64, '#f0abfc');

  canvas.toBlob(async (blob) => {
    const file = new File([blob], 'nishu-quest.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file] }).catch(() => {});
      return;
    }
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = file.name;
    link.click();
    URL.revokeObjectURL(link.href);
  });
}