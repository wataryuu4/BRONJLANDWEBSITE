(() => {
  'use strict';

  const folio = document.querySelector('.nfc-folio');
  const charId = folio?.dataset.charId || '';
  const prefersMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: no-preference)').matches;

  // 1. Safe keepsake visit counter
  const visitEl = document.querySelector('[data-visit-count]');
  if (visitEl && charId) {
    try {
      const key = `bjd_nfc_visits_${charId}`;
      const prev = Number.parseInt(window.localStorage.getItem(key) || '0', 10);
      const count = Number.isFinite(prev) && prev >= 0 ? prev + 1 : 1;
      window.localStorage.setItem(key, String(count));
      visitEl.textContent = count === 1 ? '第 1 次感应' : `第 ${count} 次重访`;
    } catch {
      visitEl.textContent = '信物已解锁';
    }
  }

  // 2. Sealed draft slip cycler (interactive Easter egg)
  const notesScript = document.getElementById('nfc-notes-data');
  if (notesScript) {
    let notes = [];
    try {
      const parsed = JSON.parse(notesScript.textContent || '[]');
      if (Array.isArray(parsed)) notes = parsed;
    } catch {
      notes = [];
    }

    const stage = document.querySelector('.nfc-note-stage');
    const labelEl = document.querySelector('[data-note-label]');
    const textEl = document.querySelector('[data-note-text]');
    const counterEl = document.querySelector('[data-note-counter]');
    const nextBtn = document.querySelector('[data-next-note]');
    const dotsWrap = document.querySelector('[data-note-dots]');

    if (notes.length > 0 && labelEl && textEl) {
      let index = 0;

      const renderNote = (nextIndex, animate = false) => {
        index = ((nextIndex % notes.length) + notes.length) % notes.length;
        const item = notes[index];
        labelEl.textContent = item.label || '';
        textEl.textContent = item.text || '';
        if (counterEl) {
          const cur = String(index + 1).padStart(2, '0');
          const total = String(notes.length).padStart(2, '0');
          counterEl.textContent = `残页 ${cur} / ${total}`;
        }
        if (dotsWrap) {
          for (const dot of dotsWrap.querySelectorAll('[data-note-index]')) {
            const active = Number(dot.dataset.noteIndex) === index;
            dot.setAttribute('aria-current', active ? 'true' : 'false');
          }
        }
        if (animate && stage && prefersMotion()) {
          stage.classList.remove('is-switching');
          void stage.offsetWidth;
          stage.classList.add('is-switching');
        }
      };

      nextBtn?.addEventListener('click', () => renderNote(index + 1, true));
      dotsWrap?.addEventListener('click', (event) => {
        const btn = event.target.closest('[data-note-index]');
        if (!btn) return;
        renderNote(Number(btn.dataset.noteIndex), true);
      });
    }
  }

  // 3. Copy permanent NFC URL button
  const copyUrlBtn = document.querySelector('[data-copy-url]');
  const copyUrlStatus = document.querySelector('[data-copy-url-status]');
  copyUrlBtn?.addEventListener('click', async () => {
    const url = window.location.href;
    try {
      if (!navigator.clipboard) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(url);
      if (copyUrlStatus) copyUrlStatus.textContent = '已复制专属链接，可收藏以便日后回访。';
    } catch {
      if (copyUrlStatus) copyUrlStatus.textContent = `请长按或手动复制当前地址：${url}`;
    }
  });

  // 4. Portrait lightbox (pairs with portal.js #lightbox dialog)
  const lightbox = document.getElementById('lightbox');
  const portraitBtn = document.querySelector('.nfc-portrait-zoom');
  let returnFocusEl = null;

  portraitBtn?.addEventListener('click', () => {
    if (!lightbox || typeof lightbox.showModal !== 'function') return;
    const source = portraitBtn.querySelector('img');
    if (!source?.naturalWidth) return;
    returnFocusEl = portraitBtn;
    const dialogImg = lightbox.querySelector('img');
    const dialogCap = lightbox.querySelector('p');
    if (dialogImg) {
      dialogImg.src = source.currentSrc || source.src;
      dialogImg.alt = source.alt;
    }
    if (dialogCap) {
      dialogCap.textContent = portraitBtn.dataset.caption || source.alt;
    }
    lightbox.showModal();
  });

  lightbox?.addEventListener('close', () => {
    returnFocusEl?.focus();
    returnFocusEl = null;
  });
})();
