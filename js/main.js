(() => {
  // ============================================================
  // 1. Theme controls
  // ============================================================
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

  // ============================================================
  // 2. Featured project rotation
  // ============================================================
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

  // ============================================================
  // 3. Featured credential rotation
  // ============================================================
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

  const recipientEmail = 'scientistegong08@gmail.com';
  const buildMailLinks = (subject, body) => {
    const cleanSubject = (subject || '').trim();
    const cleanBody = (body || '').trim();
    const mailto = `mailto:${recipientEmail}?subject=${encodeURIComponent(cleanSubject)}&body=${encodeURIComponent(cleanBody)}`;
    const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipientEmail)}&su=${encodeURIComponent(cleanSubject)}&body=${encodeURIComponent(cleanBody)}`;
    const outlook = `https://outlook.live.com/mail/0/deeplink/compose?to=${encodeURIComponent(recipientEmail)}&subject=${encodeURIComponent(cleanSubject)}&body=${encodeURIComponent(cleanBody)}`;
    return { mailto, gmail, outlook };
  };

  const wireCopyButton = (button, getText, defaultLabel = 'Copy message') => {
    if (!button) return;
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(getText());
        button.textContent = 'Copied!';
        setTimeout(() => { button.textContent = defaultLabel; }, 2000);
      } catch (_) {
        button.textContent = recipientEmail;
      }
    });
  };

  // Dedicated email compose page (email.html).
  const emailForm = document.querySelector('#email-compose-form');
  if (emailForm) {
    const subjectInput = emailForm.querySelector('#email-subject');
    const bodyInput = emailForm.querySelector('#email-body');
    const gmailBtn = emailForm.querySelector('#email-gmail-btn');
    const outlookBtn = emailForm.querySelector('#email-outlook-btn');
    const mailtoRetry = emailForm.querySelector('#email-mailto-retry');
    const copyBtn = emailForm.querySelector('#email-copy-btn');
    const statusBox = emailForm.querySelector('#email-status');

    const syncLinks = () => {
      const links = buildMailLinks(subjectInput?.value, bodyInput?.value);
      if (gmailBtn) gmailBtn.href = links.gmail;
      if (outlookBtn) outlookBtn.href = links.outlook;
      if (mailtoRetry) mailtoRetry.href = links.mailto;
      return links;
    };

    subjectInput?.addEventListener('input', syncLinks);
    bodyInput?.addEventListener('input', syncLinks);
    wireCopyButton(copyBtn, () => `To: Scientist Egong <${recipientEmail}>\nSubject: ${subjectInput?.value.trim() || ''}\n\n${bodyInput?.value.trim() || ''}`);

    emailForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!emailForm.reportValidity()) return;
      const links = syncLinks();
      if (statusBox) statusBox.hidden = false;
      window.location.href = links.mailto;
    });
  }

  // Mini "Get in touch" modal triggered from header/CTA links across pages.
  const contactTriggers = document.querySelectorAll('a[href$="#contact"]');
  if (contactTriggers.length) {
    const dialog = document.createElement('dialog');
    dialog.className = 'contact-modal';
    dialog.setAttribute('aria-labelledby', 'contact-modal-title');
    dialog.innerHTML = `
      <div class="contact-modal-card">
        <div class="contact-modal-head">
          <div>
            <p class="eyebrow">Get in touch</p>
            <h2 id="contact-modal-title">Send a message</h2>
            <p class="contact-modal-to">To: Scientist Egong (${recipientEmail})</p>
          </div>
          <button class="contact-modal-close" type="button" aria-label="Close contact form">&times;</button>
        </div>
        <form class="contact-form" id="mini-contact-form">
          <div class="form-field">
            <label for="mini-name">Your name</label>
            <input id="mini-name" name="name" type="text" required autocomplete="name" placeholder="Jane Doe">
          </div>
          <div class="form-field">
            <label for="mini-email">Your email</label>
            <input id="mini-email" name="email" type="email" required autocomplete="email" placeholder="you@example.com">
          </div>
          <div class="form-field">
            <label for="mini-message">Message</label>
            <textarea id="mini-message" name="message" rows="4" required placeholder="Tell me about the role, project, or inquiry..."></textarea>
          </div>
          <div class="form-actions">
            <button class="btn" type="submit">Send message</button>
            <button class="btn o" type="button" data-modal-cancel>Cancel</button>
          </div>
          <div class="form-status" id="mini-contact-status" hidden role="status" aria-live="polite">
            <p><strong>Message ready for Scientist Egong.</strong> Choose how you want to send it:</p>
            <div class="form-status-actions">
              <a class="btn" id="mini-gmail-link" href="https://mail.google.com/mail/?view=cm&amp;fs=1&amp;to=${recipientEmail}" target="_blank" rel="noopener noreferrer">Open in Gmail</a>
              <a class="btn o" id="mini-outlook-link" href="https://outlook.live.com/mail/0/deeplink/compose?to=${recipientEmail}" target="_blank" rel="noopener noreferrer">Open in Outlook</a>
              <a class="btn o" id="mini-mailto-link" href="mailto:${recipientEmail}">Mail App</a>
              <button class="btn o" id="mini-copy-btn" type="button">Copy message</button>
            </div>
          </div>
        </form>
      </div>
    `;
    document.body.appendChild(dialog);

    const miniForm = dialog.querySelector('#mini-contact-form');
    const nameField = dialog.querySelector('#mini-name');
    const emailField = dialog.querySelector('#mini-email');
    const messageField = dialog.querySelector('#mini-message');
    const statusBox = dialog.querySelector('#mini-contact-status');
    const gmailLink = dialog.querySelector('#mini-gmail-link');
    const outlookLink = dialog.querySelector('#mini-outlook-link');
    const mailtoLink = dialog.querySelector('#mini-mailto-link');
    const copyBtn = dialog.querySelector('#mini-copy-btn');

    const closeModal = () => {
      if (dialog.open) dialog.close();
    };

    dialog.querySelector('.contact-modal-close')?.addEventListener('click', closeModal);
    dialog.querySelector('[data-modal-cancel]')?.addEventListener('click', closeModal);
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) closeModal();
    });

    const getFormatted = () => {
      const name = nameField.value.trim();
      const senderEmail = emailField.value.trim();
      const message = messageField.value.trim();
      return {
        subject: `Portfolio message from ${name}`,
        body: `Name: ${name}\nEmail: ${senderEmail}\n\n${message}`
      };
    };

    wireCopyButton(copyBtn, () => {
      const { subject, body } = getFormatted();
      return `To: Scientist Egong <${recipientEmail}>\nSubject: ${subject}\n\n${body}`;
    });

    miniForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!miniForm.reportValidity()) return;
      const { subject, body } = getFormatted();
      const links = buildMailLinks(subject, body);
      gmailLink.href = links.gmail;
      outlookLink.href = links.outlook;
      mailtoLink.href = links.mailto;
      statusBox.hidden = false;
      window.location.href = links.mailto;
    });

    for (const trigger of contactTriggers) {
      trigger.addEventListener('click', (event) => {
        if (typeof dialog.showModal !== 'function') return;
        event.preventDefault();
        statusBox.hidden = true;
        dialog.showModal();
        nameField.focus();
      });
    }
  }
})();
