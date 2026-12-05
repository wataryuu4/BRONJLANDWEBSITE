(() => {
  'use strict';

  const remoteAssets = 'https://raw.githubusercontent.com/wataryuu4/BRONJLANDWEBSITE/main/assets/';
  for (const img of document.querySelectorAll('img[data-original]')) {
    const fallback = () => {
      if (!img.dataset.retried) {
        img.dataset.retried = '1';
        img.src = remoteAssets + encodeURIComponent(img.dataset.original);
      } else {
        img.classList.add('missing');
        img.closest('button.zoom')?.setAttribute('disabled', '');
      }
    };
    img.addEventListener('error', fallback);
    if (img.complete && !img.naturalWidth) fallback();
  }

  const menu = document.querySelector('.menu');
  const nav = document.querySelector('#nav');
  if (menu && nav) {
    const setOpen = open => menu.setAttribute('aria-expanded', String(open));
    const isOpen = () => menu.getAttribute('aria-expanded') === 'true';
    menu.addEventListener('click', () => setOpen(!isOpen()));
    nav.addEventListener('click', event => {
      if (event.target.closest('a')) setOpen(false);
    });
    menu.parentElement.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !isOpen() || !menu.offsetWidth) return;
      setOpen(false);
      menu.focus();
    });
    menu.hidden = false;
  }

  const filters = document.querySelector('.listing .filterbar');
  if (filters) {
    const listing = filters.closest('.listing');
    const input = filters.querySelector('input[type="search"]');
    const chips = [...filters.querySelectorAll('.chip')];
    const entries = [...listing.querySelectorAll('.news-row')].map(row => ({
      row,
      tags: JSON.parse(row.dataset.tags),
      text: row.dataset.search,
    }));
    const feedback = listing.querySelector('.news-feedback');
    const result = feedback.querySelector('.results');
    const clear = feedback.querySelector('.clear-filters');
    const empty = listing.querySelector('.empty');
    const selected = new Set();

    function filterNews() {
      const words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      const labels = [...selected];
      let visible = 0;
      for (const { row, tags, text } of entries) {
        row.hidden = !labels.every(tag => tags.includes(tag)) || !words.every(word => text.includes(word));
        if (!row.hidden) visible++;
      }
      for (const chip of chips) {
        const active = chip.dataset.category ? selected.has(chip.dataset.category) : !selected.size;
        chip.classList.toggle('active', active);
        chip.setAttribute('aria-pressed', String(active));
      }
      result.textContent = `共 ${visible} 条资讯`;
      empty.hidden = visible !== 0;
      clear.hidden = !selected.size && !input.value;
    }

    for (const chip of chips) {
      chip.addEventListener('click', () => {
        const label = chip.dataset.category;
        if (!label) selected.clear();
        else if (selected.has(label)) selected.delete(label);
        else selected.add(label);
        filterNews();
      });
    }
    input.addEventListener('input', filterNews);
    clear.addEventListener('click', () => {
      input.value = '';
      selected.clear();
      input.focus();
      filterNews();
    });
    filterNews();
    filters.hidden = false;
    feedback.hidden = false;
  }

  const dialog = document.querySelector('#lightbox');
  let trigger;
  for (const button of document.querySelectorAll('.zoom')) {
    button.addEventListener('click', () => {
      const source = button.querySelector('img');
      if (!source?.naturalWidth) return;
      trigger = button;
      const image = dialog.querySelector('img');
      image.src = source.currentSrc || source.src;
      image.alt = button.dataset.caption;
      dialog.querySelector('p').textContent = button.dataset.caption;
      dialog.showModal();
    });
  }
  dialog?.querySelector('.close')?.addEventListener('click', () => dialog.close());
  dialog?.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog?.addEventListener('close', () => trigger?.focus());

  for (const button of document.querySelectorAll('[data-copy]')) {
    button.addEventListener('click', async () => {
      const status = button.parentElement.querySelector('.copy-status');
      try {
        if (!navigator.clipboard) throw Error('Clipboard unavailable');
        await navigator.clipboard.writeText(button.dataset.copy);
        if (status) status.textContent = '群号已复制。';
      } catch {
        if (status) status.textContent = '请手动复制群号：' + button.dataset.copy;
      }
    });
  }
})();
