(() => {
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const coarsePointer = window.matchMedia?.('(pointer: coarse)').matches;

  /* ---- 1. True 3D Hero Book Deck + Stage Parallax ---- */
  const heroBand = document.querySelector('.library-hero-band');
  const heroStage = document.querySelector('.hero-books');
  const heroBooks = [...document.querySelectorAll('.hero-book-btn')];
  const deckTabs = [...document.querySelectorAll('.hero-deck-tab')];
  const prevBtn = document.querySelector('.hero-stage-nav--prev');
  const nextBtn = document.querySelector('.hero-stage-nav--next');
  const featTopic = document.querySelector('#featured-topic');
  const featTitle = document.querySelector('#featured-title');
  const featSub = document.querySelector('#featured-sub');
  const featOpen = document.querySelector('#featured-open');
  const featPdf = document.querySelector('#featured-pdf');

  /* PDFs that need a free account: sign-up link when signed out, the PDF itself when signed in.
     The PDF address checks the session again, so this only decides which button to show. */
  const signedIn = /(?:^|;\s*)token=[^;]+/.test(document.cookie);
  const channel = new URLSearchParams();
  try {
    const landing = new URLSearchParams(location.search);
    const saved = new URLSearchParams(sessionStorage.getItem('jr_ebook_utm') || '');
    const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
    const from = keys.some((key) => landing.get(key)) ? landing : saved;
    for (const key of keys) {
      if (from.get(key)) channel.set(key, from.get(key));
    }
    if (String(channel)) sessionStorage.setItem('jr_ebook_utm', String(channel));
  } catch { /* storage blocked: the channel is simply not carried over */ }
  const signUpHref = (href) => (String(channel) ? `${href}&${channel}` : href);
  for (const link of document.querySelectorAll('.book-pdf[data-member-pdf]')) {
    if (signedIn) {
      link.href = link.dataset.memberPdf;
      link.textContent = '↓ PDF';
      link.setAttribute('aria-label', link.getAttribute('aria-label').replace('免费注册，领取', '下载'));
    } else {
      link.href = signUpHref(link.getAttribute('href'));
    }
  }

  let activeIndex = 0;

  function applyDeck(nextIndex) {
    if (!heroBooks.length) return;
    activeIndex = ((nextIndex % heroBooks.length) + heroBooks.length) % heroBooks.length;
    const total = heroBooks.length;
    heroBooks.forEach((btn, idx) => {
      const slot = (idx - activeIndex + total) % total;
      btn.dataset.slot = String(slot);
      btn.setAttribute('aria-pressed', String(slot === 0));
    });
    deckTabs.forEach((tab, idx) => {
      tab.setAttribute('aria-selected', String(idx === activeIndex));
    });
    const current = heroBooks[activeIndex];
    if (featTopic) featTopic.textContent = current.dataset.topicLabel || '';
    if (featTitle) featTitle.textContent = current.dataset.title || '';
    if (featSub) {
      featSub.textContent = current.dataset.subtitle || '';
      featSub.hidden = !current.dataset.subtitle;
    }
    if (featOpen) featOpen.setAttribute('href', current.dataset.href || '#library');
    if (featPdf) {
      const pdfHref = current.dataset.pdf || '';
      if (pdfHref) {
        const signUp = signedIn ? '' : current.dataset.pdfSignUp;
        featPdf.setAttribute('href', signUp ? signUpHref(signUp) : pdfHref);
        featPdf.textContent = signUp ? '注册领 PDF' : '↓ 下载 PDF';
        // The address of a sign-up book redirects, so the browser must not save it as a file.
        featPdf.toggleAttribute('download', !current.dataset.pdfSignUp);
        featPdf.hidden = false;
      } else {
        featPdf.hidden = true;
      }
    }
  }

  heroBooks.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      if (idx === activeIndex && btn.dataset.href) {
        location.href = btn.dataset.href;
      } else {
        applyDeck(idx);
      }
    });
  });
  deckTabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => applyDeck(idx));
  });
  prevBtn?.addEventListener('click', () => applyDeck(activeIndex - 1));
  nextBtn?.addEventListener('click', () => applyDeck(activeIndex + 1));
  if (heroBooks.length) applyDeck(0);

  if (heroBand && heroStage && !reducedMotion && !coarsePointer) {
    heroBand.addEventListener('pointermove', (event) => {
      const rect = heroBand.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const py = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      heroStage.style.setProperty('--stage-rx', `${(py * -5).toFixed(2)}deg`);
      heroStage.style.setProperty('--stage-ry', `${(px * 8).toFixed(2)}deg`);
    });
    heroBand.addEventListener('pointerleave', () => {
      heroStage.style.setProperty('--stage-rx', '0deg');
      heroStage.style.setProperty('--stage-ry', '0deg');
    });
  }

  /* ---- 2. Subtle Desktop 3D Card Tilt on Shelf ---- */
  const bookGrid = document.querySelector('.book-grid');
  if (bookGrid && !reducedMotion && !coarsePointer) {
    let activeCard = null;
    bookGrid.addEventListener('pointermove', (event) => {
      const card = event.target.closest?.('.book-card');
      if (activeCard && activeCard !== card) {
        activeCard.style.setProperty('--rx', '0deg');
        activeCard.style.setProperty('--ry', '0deg');
      }
      activeCard = card || null;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const py = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      card.style.setProperty('--rx', `${(py * -3.5).toFixed(2)}deg`);
      card.style.setProperty('--ry', `${(px * 4.5).toFixed(2)}deg`);
    });
    bookGrid.addEventListener('pointerleave', () => {
      if (activeCard) {
        activeCard.style.setProperty('--rx', '0deg');
        activeCard.style.setProperty('--ry', '0deg');
        activeCard = null;
      }
    });
  }

  /* ---- 3. Shelf Search, Hot Queries & Topic Filter ---- */
  const input = document.querySelector('#book-query');
  const filters = document.querySelector('.topic-filters');
  const hotWrap = document.querySelector('.hot-queries');
  if (!input || !filters) return;

  const buttons = [...filters.querySelectorAll('button')];
  const hotButtons = hotWrap ? [...hotWrap.querySelectorAll('button.hot-pill')] : [];
  const count = document.querySelector('.book-count');
  const empty = document.querySelector('.shelf-empty');
  const normalize = (value) => value.normalize('NFKC').toLowerCase();
  const entries = [...document.querySelectorAll('.book-card')].map((card) => ({
    card,
    topic: card.dataset.topic,
    search: normalize(card.dataset.search || ''),
  }));
  const validTopics = new Set(buttons.map((button) => button.value));
  let topic = '';

  function render() {
    const rawQuery = input.value.trim();
    const words = normalize(rawQuery).split(/\s+/).filter(Boolean);
    let visible = 0;
    for (const { card, topic: bookTopic, search } of entries) {
      const matches = (!topic || bookTopic === topic) && words.every((word) => search.includes(word));
      card.hidden = !matches;
      if (matches) visible += 1;
    }
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.value === topic));
    for (const pill of hotButtons) {
      pill.setAttribute('aria-pressed', String(normalize(rawQuery) === normalize(pill.dataset.q || '')));
    }
    if (count) count.textContent = `${visible} 本`;
    if (empty) empty.hidden = visible > 0;
  }

  function syncFromUrl() {
    const params = new URLSearchParams(location.search);
    const savedTopic = params.get('topic') || '';
    topic = validTopics.has(savedTopic) ? savedTopic : '';
    input.value = params.get('q') || '';
    render();
  }

  function syncUrl(push) {
    const url = new URL(location.href);
    if (topic) url.searchParams.set('topic', topic);
    else url.searchParams.delete('topic');
    if (input.value.trim()) url.searchParams.set('q', input.value.trim());
    else url.searchParams.delete('q');
    if (url.href !== location.href) {
      if (push) history.pushState(null, '', url);
      else history.replaceState(null, '', url);
    }
    render();
  }

  input.closest('.book-search').hidden = false;
  filters.hidden = false;
  if (hotWrap) hotWrap.hidden = false;

  input.addEventListener('input', () => syncUrl(false));
  for (const button of buttons) {
    button.addEventListener('click', () => {
      topic = button.value;
      syncUrl(true);
    });
  }
  for (const pill of hotButtons) {
    pill.addEventListener('click', () => {
      const targetQ = pill.dataset.q || '';
      topic = '';
      input.value = normalize(input.value.trim()) === normalize(targetQ) ? '' : targetQ;
      syncUrl(true);
    });
  }
  if (empty) {
    empty.querySelector('button')?.addEventListener('click', () => {
      topic = '';
      input.value = '';
      syncUrl(true);
      input.focus();
    });
  }
  addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      input.focus();
    }
  });
  addEventListener('popstate', syncFromUrl);
  syncFromUrl();
})();
