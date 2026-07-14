/* ============================================================
   AmoxDev — projects.js
   JSON-driven project CMS: load · search · categories · sort ·
   pagination · lazy images · preview modal
   ============================================================ */
(function () {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ---------- CMS service ----------
     Primary source: data/projects.json (fetched over HTTP).
     Fallback: data/projects.js (window.AMOX_PROJECTS_FALLBACK) so the
     page still works when opened directly from the file system.
     Swap this service for Supabase/Firebase later without touching the UI. */
  const CmsService = {
    async getProjects() {
      try {
        const res = await fetch("data/projects.json", { cache: "no-store" });
        if (!res.ok) throw new Error("HTTP " + res.status);
        return { projects: await res.json(), source: "json" };
      } catch (err) {
        return { projects: window.AMOX_PROJECTS_FALLBACK || [], source: "fallback" };
      }
    },
  };

  /* ---------- State ---------- */
  const state = {
    projects: [],
    query: "",
    category: "All",
    sort: "newest",
    page: 1,
    perPage: 6,
  };

  const grid = $("#projects-grid");
  const chipsEl = $("#chips");
  const searchInput = $("#search-input");
  const sortSelect = $("#sort-select");
  const paginationEl = $("#pagination");
  const emptyEl = $("#projects-empty");
  const noticeEl = $("#projects-notice");

  /* ---------- Modal ---------- */
  const modal = $("#project-modal");
  let lastFocused = null;

  function openModal(project) {
    lastFocused = document.activeElement;
    $("#modal-img").src = project.image;
    $("#modal-img").alt = project.title;
    $("#modal-title").textContent = project.title;
    $("#modal-category").textContent = project.category;
    $("#modal-date").textContent = formatDate(project.date);
    $("#modal-desc").textContent = project.description;
    $("#modal-tags").innerHTML = (project.tags || [])
      .map((t) => `<span>${escapeHtml(t)}</span>`)
      .join("");

    const live = $("#modal-live");
    const github = $("#modal-github");
    toggleLink(live, project.liveUrl);
    toggleLink(github, project.githubUrl);

    modal.hidden = false;
    document.body.classList.add("modal-open");
    requestAnimationFrame(() => modal.classList.add("open"));
  }

  function toggleLink(el, url) {
    const valid = url && url !== "#";
    el.style.display = valid ? "" : "none";
    if (valid) el.href = url;
  }

  /* Clicking a card goes straight to that project's demo site.
     Projects without a live demo still fall back to the preview modal. */
  function openProject(project) {
    const url = project.liveUrl;
    if (url && url !== "#") window.open(url, "_blank", "noopener");
    else openModal(project);
  }

  function closeModal() {
    modal.classList.remove("open");
    document.body.classList.remove("modal-open");
    setTimeout(() => {
      modal.hidden = true;
      if (lastFocused) lastFocused.focus();
    }, 350);
  }

  modal.addEventListener("click", (e) => {
    if (e.target.closest("[data-close-modal]")) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });

  /* ---------- Helpers ---------- */
  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[ch]);
  }

  function formatDate(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (isNaN(d)) return iso;
    return d.toLocaleDateString("en-US", { year: "numeric", month: "long" });
  }

  /* ---------- Filtering / sorting pipeline ---------- */
  function getFiltered() {
    const q = state.query.toLowerCase();

    let list = state.projects.filter((p) => {
      const matchesCategory = state.category === "All" || p.category === state.category;
      if (!matchesCategory) return false;
      if (!q) return true;
      const haystack = [p.title, p.category, ...(p.tags || [])].join(" ").toLowerCase();
      return haystack.includes(q);
    });

    list.sort((a, b) => {
      // Featured projects always come first
      if (!!b.featured - !!a.featured) return !!b.featured - !!a.featured;
      switch (state.sort) {
        case "oldest": return new Date(a.date) - new Date(b.date);
        case "alpha":  return a.title.localeCompare(b.title);
        default:       return new Date(b.date) - new Date(a.date); // newest
      }
    });

    return list;
  }

  /* ---------- Render: category chips ---------- */
  function renderChips() {
    const counts = {};
    state.projects.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    const categories = ["All", ...Object.keys(counts).sort()];

    chipsEl.innerHTML = categories
      .map((cat) => {
        const count = cat === "All" ? state.projects.length : counts[cat];
        const active = state.category === cat ? " active" : "";
        return `<button class="chip${active}" data-category="${escapeHtml(cat)}" role="tab" aria-selected="${state.category === cat}">
                  ${escapeHtml(cat)} <span class="count">${count}</span>
                </button>`;
      })
      .join("");
  }

  chipsEl.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    state.category = chip.dataset.category;
    state.page = 1;
    renderChips();
    renderGrid();
  });

  /* ---------- Render: project cards ---------- */
  function renderGrid() {
    const list = getFiltered();
    const totalPages = Math.max(1, Math.ceil(list.length / state.perPage));
    state.page = Math.min(state.page, totalPages);

    const start = (state.page - 1) * state.perPage;
    const pageItems = list.slice(start, start + state.perPage);

    emptyEl.hidden = list.length > 0;

    grid.innerHTML = pageItems
      .map(
        (p, i) => `
      <article class="project-card glass" data-id="${p.id}" data-tilt style="--d:${i * 0.08}s" tabindex="0" aria-label="Open the ${escapeHtml(p.title)} demo site">
        <div class="project-media">
          ${p.featured ? '<span class="featured-badge">★ Featured</span>' : ""}
          <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.title)}" loading="lazy" />
          <div class="project-overlay"><span class="preview-btn">Live Preview ↗</span></div>
        </div>
        <div class="project-info">
          <div class="project-meta">
            <span>${escapeHtml(p.category)}</span>
            <time datetime="${escapeHtml(p.date || "")}">${formatDate(p.date)}</time>
          </div>
          <h3>${escapeHtml(p.title)}</h3>
          <p class="desc">${escapeHtml(p.description)}</p>
          <div class="project-tags">${(p.tags || []).map((t) => `<span>${escapeHtml(t)}</span>`).join("")}</div>
        </div>
      </article>`
      )
      .join("");

    // Staggered entrance + lazy image fade-in + tilt
    $$(".project-card", grid).forEach((card) => {
      requestAnimationFrame(() => requestAnimationFrame(() => card.classList.add("in")));

      const img = $("img", card);
      if (img.complete && img.naturalWidth) img.classList.add("loaded");
      else img.addEventListener("load", () => img.classList.add("loaded"), { once: true });
      img.addEventListener("error", () => img.classList.add("loaded"), { once: true });

      if (window.__makeTilt) window.__makeTilt(card);

      const project = state.projects.find((p) => String(p.id) === card.dataset.id);
      card.addEventListener("click", () => openProject(project));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openProject(project);
        }
      });
    });

    renderPagination(totalPages);
  }

  /* ---------- Render: pagination ---------- */
  function renderPagination(totalPages) {
    if (totalPages <= 1) {
      paginationEl.innerHTML = "";
      return;
    }

    let html = `<button class="page-btn" data-page="${state.page - 1}" ${state.page === 1 ? "disabled" : ""} aria-label="Previous page">←</button>`;
    for (let i = 1; i <= totalPages; i++) {
      html += `<button class="page-btn${i === state.page ? " active" : ""}" data-page="${i}" aria-label="Page ${i}">${i}</button>`;
    }
    html += `<button class="page-btn" data-page="${state.page + 1}" ${state.page === totalPages ? "disabled" : ""} aria-label="Next page">→</button>`;
    paginationEl.innerHTML = html;
  }

  paginationEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".page-btn");
    if (!btn || btn.disabled) return;
    state.page = parseInt(btn.dataset.page, 10);
    renderGrid();
    $("#projects").scrollIntoView({ behavior: "smooth" });
  });

  /* ---------- Search + sort ---------- */
  searchInput.addEventListener("input", () => {
    state.query = searchInput.value.trim();
    state.page = 1;
    renderGrid();
  });

  sortSelect.addEventListener("change", () => {
    state.sort = sortSelect.value;
    state.page = 1;
    renderGrid();
  });

  /* ---------- Init ---------- */
  (async function init() {
    const { projects, source } = await CmsService.getProjects();
    state.projects = projects;
    if (source === "fallback" && location.protocol === "file:") {
      noticeEl.hidden = false;
    }
    renderChips();
    renderGrid();
  })();
})();
