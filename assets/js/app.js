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

  // Copy code & copy permalink handlers
  document.addEventListener("click", async (event) => {
    const copyBtn = event.target.closest("[data-copy-target]");
    if (copyBtn) {
      const targetId = copyBtn.getAttribute("data-copy-target");
      const codeEl = document.getElementById(targetId);
      if (!codeEl) return;
      await copyText(codeEl.textContent);
      flashButton(copyBtn, "Copied!");
      return;
    }

    const shareBtn = event.target.closest("[data-share-url]");
    if (shareBtn) {
      const shareUrl = shareBtn.getAttribute("data-share-url");
      if (!shareUrl) return;
      await copyText(shareUrl);
      flashButton(shareBtn, "Link Copied!");
    }
  });

  // Workbench switching & Index filtering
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

  let activeLang = "all";
  let query = "";
  let selectedSlug = wbItems.length ? wbItems[0].dataset.wbSlug : "";

  function selectWorkbenchSnippet(slug, shouldScroll = false) {
    if (!slug) return;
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
  }

  wbItems.forEach((item) => {
    item.addEventListener("click", () => {
      selectWorkbenchSnippet(item.dataset.wbSlug, false);
    });
  });

  document.addEventListener("click", (event) => {
    const loadBtn = event.target.closest("[data-load-wb]");
    if (!loadBtn) return;
    selectWorkbenchSnippet(loadBtn.getAttribute("data-load-wb"), true);
  });

  function applyFilters() {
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

    // Keep workbench sidebar synchronized with active filters
    wbItems.forEach((item) => {
      const slug = item.dataset.wbSlug;
      item.hidden = !visibleSlugs.includes(slug);
    });

    if (wbListCount) {
      wbListCount.textContent = String(visibleSlugs.length);
    }

    if (visibleSlugs.length > 0 && !visibleSlugs.includes(selectedSlug)) {
      selectWorkbenchSnippet(visibleSlugs[0], false);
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
  }

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      filterPills.forEach((p) => {
        p.classList.remove("is-active");
        p.setAttribute("aria-pressed", "false");
      });
      pill.classList.add("is-active");
      pill.setAttribute("aria-pressed", "true");
      activeLang = (pill.dataset.lang || "all").trim().toLowerCase();
      applyFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", (event) => {
      query = event.target.value.trim().replace(/^#/, "").toLowerCase();
      applyFilters();
    });
  }

  document.addEventListener("click", (event) => {
    const tagBtn = event.target.closest(".tag-btn");
    if (!tagBtn) return;
    query = (tagBtn.dataset.tag || "").trim().toLowerCase();
    if (searchInput) searchInput.value = query;
    applyFilters();
  });

  function clearAll() {
    activeLang = "all";
    query = "";
    if (searchInput) searchInput.value = "";
    filterPills.forEach((p) => {
      const isAll = p.dataset.lang === "all";
      p.classList.toggle("is-active", isAll);
      p.setAttribute("aria-pressed", isAll ? "true" : "false");
    });
    applyFilters();
  }

  if (resetBtn) resetBtn.addEventListener("click", clearAll);
  if (emptyReset) emptyReset.addEventListener("click", clearAll);

  // URL ?tag= and ?snippet= deep-linking support
  const params = new URLSearchParams(window.location.search);
  if (params.has("tag")) {
    query = params.get("tag").trim().replace(/^#/, "").toLowerCase();
    if (searchInput) searchInput.value = query;
  }
  if (params.has("snippet")) {
    selectWorkbenchSnippet(params.get("snippet").trim(), false);
  }

  // Keyboard shortcut '/' to focus search
  document.addEventListener("keydown", (event) => {
    if (event.key === "/" && searchInput && document.activeElement !== searchInput) {
      const tag = document.activeElement?.tagName;
      if (tag !== "INPUT" && tag !== "TEXTAREA") {
        event.preventDefault();
        searchInput.focus();
      }
    }
  });

  if (cards.length > 0) {
    applyFilters();
  }
})();
