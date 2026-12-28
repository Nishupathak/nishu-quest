const themes = [
  { name: 'Meadow', sky: '#8fd3ff', ground: '#79c96b', tree: '#2f8f55' },
  { name: 'Desert', sky: '#ffd29d', ground: '#e8c07a', tree: '#7a9a3a' },
  { name: 'Snowfield', sky: '#b9c8f5', ground: '#eef4ff', tree: '#3f7f86' },
];

export const themeFor = (step) => themes[Math.min(Math.floor(step / 2), 2)];