(() => {
  const themeToggle = document.querySelector('#theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const dark = document.body.dataset.theme !== 'dark';
      if (dark) document.body.dataset.theme = 'dark';
      else delete document.body.dataset.theme;
      themeToggle.setAttribute('aria-pressed', String(dark));
      themeToggle.textContent = dark ? 'Light mode' : 'Dark mode';
    });
  }
})();
