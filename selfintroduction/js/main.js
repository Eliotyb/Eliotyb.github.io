(() => {
  const palette = document.querySelector('.palette');
  const colors = palette.querySelectorAll('input[type=color]');
  const theme = document.documentElement.style;
  palette.hidden = false;

  for (const color of colors) {
    color.addEventListener('input', () => theme.setProperty('--' + color.id, color.value));
  }

  palette.querySelector('button').addEventListener('click', () => {
    for (const color of colors) {
      color.value = color.defaultValue;
      theme.removeProperty('--' + color.id);
    }
  });

  document.addEventListener('click', event => {
    if (!palette.contains(event.target)) palette.open = false;
  });

  palette.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      palette.open = false;
      palette.querySelector('summary').focus();
    }
  });
})();
