(() => {
  "use strict";

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
  }

  function flashButton(btn, tempText) {
    const label = btn.querySelector("span");
    const original = label ? label.textContent : "";
    btn.classList.add("is-copied");
    if (label) label.textContent = tempText;
    setTimeout(() => {
      btn.classList.remove("is-copied");
      if (label) label.textContent = original;
    }, 1800);
  }

  // Extract clean source text from Rouge containers (excluding line number tables if present)
  function extractCodeText(containerEl) {
    if (!containerEl) return "";
    const codeNode = containerEl.querySelector("td.rouge-code pre") || containerEl.querySelector("pre code") || containerEl;
    return codeNode.textContent.replace(/\n$/, "");
  }

  // Copy code, copy permalink, and share workbench URL state
  document.addEventListener("click", async (event) => {
    const copyBtn = event.target.closest("[data-copy-target]");
    if (copyBtn) {
      const targetId = copyBtn.getAttribute("data-copy-target");
      const containerEl = document.getElementById(targetId);
      if (!containerEl) return;
      await copyText(extractCodeText(containerEl));
      flashButton(copyBtn, "Copied!");
      return;
    }

    const shareBtn = event.target.closest("[data-share-url]");
    if (shareBtn) {
      const shareUrl = shareBtn.getAttribute("data-share-url");
      if (!shareUrl) return;
      await copyText(shareUrl);
      flashButton(shareBtn, "Link Copied!");
      return;
    }

    const shareStateBtn = event.target.closest("[data-share-snippet]");
    if (shareStateBtn) {
      await copyText(window.location.href);
      flashButton(shareStateBtn, "URL Copied!");
    }
  });

  // Workbench switching, Two-Way URL State & Index filtering
  const searchInput = document.getElementById("snippet-search");
  const cards = Array.from(document.querySelectorAll(".snippet-card"));
  const filterPills = Array.from(document.querySelectorAll(".filter-pill"));
  const visibleCount = document.getElementById("visible-count");
  const resetBtn = document.getElementById("reset-filters");
  const emptyState = document.getElementById("empty-state");
  const emptyReset = document.getElementById("empty-reset");

  const wbItems = Array.from(document.querySelectorAll(".wb-file-item"));
  const wbPanes = Array.from(document.querySelectorAll(".wb-pane"));
  const wbListCount = document.getElementById("wb-list-count");
  const workbenchEl = document.getElementById("workbench");

  const defaultSlug = wbItems.length ? wbItems[0].dataset.wbSlug : "";
  let activeLang = "all";
  let query = "";
  let selectedSlug = defaultSlug;
  let isHydratingFromUrl = false;

  function syncUrlState(pushHistory = false) {
    if (isHydratingFromUrl || !window.history || !window.history.replaceState) return;
    const url = new URL(window.location.href);

    if (activeLang && activeLang !== "all") {
      url.searchParams.set("lang", activeLang);
    } else {
      url.searchParams.delete("lang");
    }

    if (query) {
      url.searchParams.set("q", query);
    } else {
      url.searchParams.delete("q");
    }
    // Normalize legacy ?tag= into ?q= once hydrated
    url.searchParams.delete("tag");

    if (selectedSlug && selectedSlug !== defaultSlug) {
      url.searchParams.set("snippet", selectedSlug);
    } else {
      url.searchParams.delete("snippet");
    }

    const nextUrl = url.pathname + (url.search ? url.search : "") + url.hash;
    if (pushHistory) {
      window.history.pushState({ lang: activeLang, q: query, snippet: selectedSlug }, "", nextUrl);
    } else {
      window.history.replaceState({ lang: activeLang, q: query, snippet: selectedSlug }, "", nextUrl);
    }
  }

  function setLanguagePillUI(lang) {
    const normalized = (lang || "all").trim().toLowerCase();
    const matchedPill = filterPills.find((p) => (p.dataset.lang || "").toLowerCase() === normalized);
    activeLang = matchedPill ? normalized : "all";

    filterPills.forEach((p) => {
      const isMatch = (p.dataset.lang || "").toLowerCase() === activeLang;
      p.classList.toggle("is-active", isMatch);
      p.setAttribute("aria-pressed", isMatch ? "true" : "false");
    });
  }

  function selectWorkbenchSnippet(slug, { shouldScroll = false, syncUrl = true, pushHistory = false } = {}) {
    if (!slug) return;
    const targetItem = wbItems.find((item) => item.dataset.wbSlug === slug);
    if (!targetItem) return;

    selectedSlug = slug;

    wbItems.forEach((item) => {
      const match = item.dataset.wbSlug === slug;
      item.classList.toggle("is-selected", match);
      item.setAttribute("aria-selected", match ? "true" : "false");
    });

    wbPanes.forEach((pane) => {
      const match = pane.dataset.wbPane === slug;
      pane.classList.toggle("is-active", match);
      pane.hidden = !match;
    });

    if (shouldScroll && workbenchEl) {
      workbenchEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    if (syncUrl) {
      syncUrlState(pushHistory);
    }
  }

  wbItems.forEach((item) => {
    item.addEventListener("click", () => {
      selectWorkbenchSnippet(item.dataset.wbSlug, { shouldScroll: false, syncUrl: true, pushHistory: true });
    });
  });

  document.addEventListener("click", (event) => {
    const loadBtn = event.target.closest("[data-load-wb]");
    if (!loadBtn) return;
    selectWorkbenchSnippet(loadBtn.getAttribute("data-load-wb"), { shouldScroll: true, syncUrl: true, pushHistory: true });
  });

  function applyFilters({ syncUrl = true, pushHistory = false } = {}) {
    let shownCards = 0;
    const visibleSlugs = [];

    cards.forEach((card) => {
      const lang = (card.dataset.lang || "").trim().toLowerCase();
      const haystack = (card.dataset.search || "").toLowerCase();
      const langMatch = activeLang === "all" || lang === activeLang;
      const textMatch = !query || haystack.includes(query);
      const isVisible = langMatch && textMatch;

      card.hidden = !isVisible;
      if (isVisible) {
        shownCards += 1;
        visibleSlugs.push(card.dataset.slug);
      }
    });

    wbItems.forEach((item) => {
      const slug = item.dataset.wbSlug;
      item.hidden = !visibleSlugs.includes(slug);
    });

    if (wbListCount) {
      wbListCount.textContent = String(visibleSlugs.length);
    }

    if (visibleSlugs.length > 0 && !visibleSlugs.includes(selectedSlug)) {
      selectWorkbenchSnippet(visibleSlugs[0], { shouldScroll: false, syncUrl: false });
    }

    if (visibleCount) {
      visibleCount.textContent = `Showing ${shownCards} ${shownCards === 1 ? "snippet" : "snippets"}`;
    }
    if (resetBtn) {
      resetBtn.hidden = activeLang === "all" && !query;
    }
    if (emptyState) {
      emptyState.hidden = shownCards > 0;
    }

    if (syncUrl) {
      syncUrlState(pushHistory);
    }
  }

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      setLanguagePillUI(pill.dataset.lang || "all");
      applyFilters({ syncUrl: true, pushHistory: true });
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", (event) => {
      query = event.target.value.trim().replace(/^#/, "").toLowerCase();
      applyFilters({ syncUrl: true, pushHistory: false });
    });
  }

  document.addEventListener("click", (event) => {
    const tagBtn = event.target.closest(".tag-btn");
    if (!tagBtn) return;
    query = (tagBtn.dataset.tag || "").trim().toLowerCase();
    if (searchInput) searchInput.value = query;
    applyFilters({ syncUrl: true, pushHistory: true });
  });

  function clearAll(pushHistory = true) {
    setLanguagePillUI("all");
    query = "";
    if (searchInput) searchInput.value = "";
    applyFilters({ syncUrl: true, pushHistory });
  }

  if (resetBtn) resetBtn.addEventListener("click", () => clearAll(true));
  if (emptyReset) emptyReset.addEventListener("click", () => clearAll(true));

  function hydrateFromUrl() {
    isHydratingFromUrl = true;
    const params = new URLSearchParams(window.location.search);

    const urlLang = params.get("lang");
    setLanguagePillUI(urlLang || "all");

    const urlQuery = params.get("q") || params.get("tag") || "";
    query = urlQuery.trim().replace(/^#/, "").toLowerCase();
    if (searchInput) searchInput.value = query;

    const urlSnippet = params.get("snippet");
    if (urlSnippet) {
      selectWorkbenchSnippet(urlSnippet.trim(), { shouldScroll: false, syncUrl: false });
    } else if (defaultSlug) {
      selectWorkbenchSnippet(defaultSlug, { shouldScroll: false, syncUrl: false });
    }

    if (cards.length > 0) {
      applyFilters({ syncUrl: false });
    }
    isHydratingFromUrl = false;
  }

  window.addEventListener("popstate", () => {
    hydrateFromUrl();
  });

  // Keyboard shortcuts: '/' focuses search, 'Escape' clears active filters, Up/Down navigates workbench
  document.addEventListener("keydown", (event) => {
    const tag = document.activeElement?.tagName;
    const isTyping = tag === "INPUT" || tag === "TEXTAREA";

    if (event.key === "/" && searchInput && !isTyping) {
      event.preventDefault();
      searchInput.focus();
      return;
    }

    if (event.key === "Escape") {
      if (isTyping) {
        document.activeElement.blur();
      }
      if (activeLang !== "all" || query) {
        clearAll(true);
      }
      return;
    }

    if (!isTyping && (event.key === "ArrowDown" || event.key === "ArrowUp") && wbItems.length > 0) {
      const visibleItems = wbItems.filter((el) => !el.hidden);
      if (!visibleItems.length) return;
      const idx = visibleItems.findIndex((el) => el.dataset.wbSlug === selectedSlug);
      if (idx === -1) return;
      if (document.activeElement && workbenchEl && workbenchEl.contains(document.activeElement)) {
        event.preventDefault();
        const nextIdx = event.key === "ArrowDown"
          ? (idx + 1) % visibleItems.length
          : (idx - 1 + visibleItems.length) % visibleItems.length;
        const nextItem = visibleItems[nextIdx];
        nextItem.focus();
        selectWorkbenchSnippet(nextItem.dataset.wbSlug, { shouldScroll: false, syncUrl: true, pushHistory: false });
      }
    }
  });

  hydrateFromUrl();
  syncUrlState(false);
})();
