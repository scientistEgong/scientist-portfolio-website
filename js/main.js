(() => {
  const themeToggle = document.querySelector('#theme-toggle');

  const applyTheme = (dark) => {
    if (dark) document.body.dataset.theme = 'dark';
    else delete document.body.dataset.theme;
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(dark));
      themeToggle.textContent = dark ? 'Light mode' : 'Dark mode';
    }
  };

  try {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark') applyTheme(true);
  } catch (_) {}

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const dark = document.body.dataset.theme !== 'dark';
      applyTheme(dark);
      try {
        localStorage.setItem('theme', dark ? 'dark' : 'light');
      } catch (_) {}
    });
  }

  // Show a changing selection on the homepage; the Projects page lists them all.
  const projectList = document.querySelector('#featured-projects');
  if (projectList) {
    const cards = Array.from(projectList.children);
    for (let i = cards.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [cards[i], cards[j]] = [cards[j], cards[i]];
    }
    cards.forEach((card, index) => {
      card.hidden = index >= 2;
      projectList.appendChild(card);
    });
  }

  // Feature one credential on the homepage; additional cards can rotate into this spot.
  const credentialList = document.querySelector('#featured-credentials');
  if (credentialList) {
    const cards = Array.from(credentialList.children);
    for (let i = cards.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [cards[i], cards[j]] = [cards[j], cards[i]];
    }
    cards.forEach((card, index) => {
      card.hidden = index >= 1;
      credentialList.appendChild(card);
    });
  }
})();
