(function () {
  const toast = document.getElementById('copy-toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message || 'Copied to clipboard';
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 1800);
  }

  async function copyText(text, triggerBtn) {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
    }

    if (triggerBtn) {
      const label = triggerBtn.querySelector('span');
      const prev = label ? label.textContent : triggerBtn.textContent;
      triggerBtn.classList.add('is-copied');
      if (label) label.textContent = 'Copied';
      else triggerBtn.textContent = 'Copied';
      setTimeout(() => {
        triggerBtn.classList.remove('is-copied');
        if (label) label.textContent = prev;
        else triggerBtn.textContent = prev;
      }, 1500);
    }
    showToast('Snippet copied to clipboard');
  }

  // Copy buttons on snippet cards
  document.addEventListener('click', (e) => {
    const cardBtn = e.target.closest('[data-copy-code]');
    if (cardBtn) {
      const tile = cardBtn.closest('[data-snippet-card]');
      const codeEl = tile && tile.querySelector('[data-code-source]');
      if (codeEl) copyText(codeEl.textContent, cardBtn);
      return;
    }

    const mainBtn = e.target.closest('[data-copy-main]');
    if (mainBtn) {
      const mainCode = document.getElementById('main-snippet-code');
      if (mainCode) copyText(mainCode.textContent, mainBtn);
      return;
    }

    const termBtn = e.target.closest('[data-copy-terminal]');
    if (termBtn) {
      const activePane = document.querySelector('.terminal-pane:not(.is-hidden)');
      const termCode = activePane && activePane.querySelector('[data-terminal-code]');
      if (termCode) copyText(termCode.textContent, termBtn);
    }
  });

  // Homepage interactive terminal tabs
  const previewTabs = Array.from(document.querySelectorAll('[data-preview-tab]'));
  const previewPanes = Array.from(document.querySelectorAll('[data-preview-pane]'));
  previewTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const idx = tab.dataset.previewTab;
      previewTabs.forEach((t) => {
        const active = t.dataset.previewTab === idx;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      previewPanes.forEach((p) => {
        p.classList.toggle('is-hidden', p.dataset.previewPane !== idx);
      });
    });
  });

  // Line numbers on single snippet detail view
  const lineGutter = document.querySelector('[data-line-numbers]');
  const mainCodeEl = document.getElementById('main-snippet-code');
  if (lineGutter && mainCodeEl) {
    const lines = mainCodeEl.textContent.replace(/\n$/, '').split('\n').length;
    lineGutter.innerHTML = Array.from({ length: lines }, (_, i) => `<span>${i + 1}</span>`).join('');
  }

  // Global "/" shortcut to jump to workbench or focus search
  const paletteTrigger = document.querySelector('[data-open-palette]');
  const searchInput = document.querySelector('[data-snippet-search]');

  if (paletteTrigger) {
    paletteTrigger.addEventListener('click', () => {
      if (searchInput) {
        searchInput.focus();
      } else {
        window.location.href = '/snippets/?focus=1';
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
      e.preventDefault();
      if (searchInput) {
        searchInput.focus();
      } else {
        window.location.href = '/snippets/?focus=1';
      }
    }
  });

  // Faceted filtering on /snippets/
  const cards = Array.from(document.querySelectorAll('[data-snippet-card]'));
  if (!searchInput || !cards.length) return;

  const countBadge = document.querySelector('[data-result-count]');
  const emptyState = document.querySelector('[data-no-results]');
  const clearBtns = Array.from(document.querySelectorAll('[data-clear-filters]'));
  const filterBtns = Array.from(document.querySelectorAll('[data-filter-type]'));

  const state = {
    query: '',
    language: 'all',
    category: 'all',
    difficulty: 'all',
  };

  function setFacetActive(type, value) {
    state[type] = value;
    filterBtns.forEach((btn) => {
      if (btn.dataset.filterType === type) {
        btn.classList.toggle('is-active', btn.dataset.filterValue === value);
      }
    });
  }

  function applyFilters() {
    const q = state.query.trim().toLowerCase();
    let visible = 0;

    cards.forEach((card) => {
      const hay = card.dataset.search || '';
      const matchQ = !q || hay.includes(q);
      const matchLang = state.language === 'all' || card.dataset.language === state.language;
      const matchCat = state.category === 'all' || card.dataset.category === state.category;
      const matchDiff = state.difficulty === 'all' || card.dataset.difficulty === state.difficulty;
      const show = matchQ && matchLang && matchCat && matchDiff;
      card.hidden = !show;
      if (show) visible += 1;
    });

    if (countBadge) {
      countBadge.textContent = visible + (visible === 1 ? ' snippet' : ' snippets');
    }
    if (emptyState) {
      emptyState.hidden = visible > 0;
    }
    const isDirty = q !== '' || state.language !== 'all' || state.category !== 'all' || state.difficulty !== 'all';
    clearBtns.forEach((btn) => {
      if (btn.classList.contains('clear-search')) btn.hidden = !isDirty;
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      setFacetActive(btn.dataset.filterType, btn.dataset.filterValue);
      applyFilters();
    });
  });

  searchInput.addEventListener('input', () => {
    state.query = searchInput.value;
    applyFilters();
  });

  clearBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      searchInput.value = '';
      state.query = '';
      setFacetActive('language', 'all');
      setFacetActive('category', 'all');
      setFacetActive('difficulty', 'all');
      applyFilters();
    });
  });

  // Hydrate initial filters from URL query params (?lang=python&cat=databases&q=stream&focus=1)
  const params = new URLSearchParams(window.location.search);
  if (params.get('q')) {
    searchInput.value = params.get('q');
    state.query = params.get('q');
  }
  if (params.get('lang')) {
    setFacetActive('language', params.get('lang').toLowerCase());
  }
  if (params.get('cat')) {
    setFacetActive('category', params.get('cat').toLowerCase());
  }
  if (params.get('focus') === '1') {
    searchInput.focus();
  }
  applyFilters();
})();
