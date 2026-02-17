export const keys = {};

// Initialize key state
const normalizeKey = (key) => {
  if (key === ' ') return 'space';
  return key.toLowerCase();
};

document.addEventListener('keydown', (e) => {
  keys[normalizeKey(e.key)] = true;
});

document.addEventListener('keyup', (e) => {
  keys[normalizeKey(e.key)] = false;
});
