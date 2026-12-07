(() => {
  "use strict";

  // Clipboard copy handler
  document.addEventListener("click", async (event) => {
    const copyBtn = event.target.closest("[data-copy-target]");
    if (!copyBtn) return;

    const targetId = copyBtn.getAttribute("data-copy-target");
    const codeEl = document.getElementById(targetId);
    if (!codeEl) return;

    const text = codeEl.textContent;
    const label = copyBtn.querySelector("span");
    const original = label ? label.textContent : "";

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

    copyBtn.classList.add("is-copied");
    if (label) label.textContent = "Copied!";
    setTimeout(() => {
      copyBtn.classList.remove("is-copied");
      if (label) label.textContent = original;
    }, 1800);
  });

  // Index filtering and instant search
  const searchInput = document.getElementById("snippet-search");
  const cards = Array.from(document.querySelectorAll(".snippet-card"));
  const filterPills = Array.from(document.querySelectorAll(".filter-pill"));
  const visibleCount = document.getElementById("visible-count");
  const resetBtn = document.getElementById("reset-filters");
  const emptyState = document.getElementById("empty-state");
  const emptyReset = document.getElementById("empty-reset");

  if (!cards.length) return;

  let activeLang = "all";
  let query = "";

  const params = new URLSearchParams(window.location.search);
  if (params.has("tag") && searchInput) {
    query = params.get("tag").trim().toLowerCase();
    searchInput.value = query;
  }

  function applyFilters() {
    let shown = 0;
    cards.forEach((card) => {
      const langMatch = activeLang === "all" || card.dataset.lang === activeLang;
      const haystack = card.dataset.search || "";
      const textMatch = !query || haystack.includes(query);
      const visible = langMatch && textMatch;
      card.hidden = !visible;
      if (visible) shown += 1;
    });

    if (visibleCount) {
      visibleCount.textContent = `Showing ${shown} ${shown === 1 ? "snippet" : "snippets"}`;
    }
    if (resetBtn) {
      resetBtn.hidden = activeLang === "all" && !query;
    }
    if (emptyState) {
      emptyState.hidden = shown > 0;
    }
  }

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      filterPills.forEach((p) => p.classList.remove("is-active"));
      pill.classList.add("is-active");
      activeLang = pill.dataset.lang || "all";
      applyFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      query = e.target.value.trim().toLowerCase();
      applyFilters();
    });
  }

  document.addEventListener("click", (event) => {
    const tagBtn = event.target.closest(".tag-btn");
    if (!tagBtn || !searchInput) return;
    query = tagBtn.dataset.tag || "";
    searchInput.value = query;
    applyFilters();
  });

  function clearAll() {
    activeLang = "all";
    query = "";
    if (searchInput) searchInput.value = "";
    filterPills.forEach((p) => p.classList.toggle("is-active", p.dataset.lang === "all"));
    applyFilters();
  }

  if (resetBtn) resetBtn.addEventListener("click", clearAll);
  if (emptyReset) emptyReset.addEventListener("click", clearAll);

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

  applyFilters();
})();
