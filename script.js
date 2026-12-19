(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);

  // Evita caixas vazias e o ícone de imagem quebrada quando um ficheiro não existe.
  document.querySelectorAll("img").forEach((img) => {
    img.addEventListener("error", () => {
      img.hidden = true;
      img.closest(".achievement-feature")?.classList.add("without-image");
      img.closest(".memories-feature")?.classList.add("without-image");
      img.closest(".project-active-image")?.classList.add("without-image");
    }, { once: true });
  });
  const menuButton = $(".menu-toggle");
  const navigation = $("#site-nav");
  const backdrop = $(".nav-backdrop");
  const privacyPanel = $(".privacy-panel");
  const privacyClose = $(".privacy-close");
  let focusBeforeMenu = null;
  let focusBeforePrivacy = null;

  function focusableWithin(container) {
    return [...container.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter((element) => !element.hidden);
  }
  function openMenu() {
    if (!navigation || navigation.classList.contains("open")) return;
    focusBeforeMenu = document.activeElement;
    navigation.inert = false;
    navigation.setAttribute("aria-hidden", "false");
    navigation.classList.add("open");
    document.body.classList.add("nav-open");
    menuButton?.setAttribute("aria-expanded", "true");
    menuButton?.setAttribute("aria-label", "Fechar navegação lateral");
    if (backdrop) backdrop.hidden = false;
    $(".nav-close")?.focus();
  }
  function closeMenu(restoreFocus = false) {
    if (!navigation || !navigation.classList.contains("open")) return;
    navigation.classList.remove("open");
    navigation.inert = true;
    navigation.setAttribute("aria-hidden", "true");
    document.body.classList.remove("nav-open");
    menuButton?.setAttribute("aria-expanded", "false");
    menuButton?.setAttribute("aria-label", "Abrir navegação lateral");
    if (backdrop) backdrop.hidden = true;
    if (restoreFocus) (focusBeforeMenu || menuButton)?.focus();
  }
  menuButton?.addEventListener("click", () => {
    if (navigation?.classList.contains("open")) closeMenu(true);
    else openMenu();
  });
  $(".nav-close")?.addEventListener("click", () => closeMenu(true));
  backdrop?.addEventListener("click", () => closeMenu(true));
  navigation?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => closeMenu()));

  function closePrivacy(restoreFocus = true) {
    if (!privacyPanel || privacyPanel.hidden) return;
    privacyPanel.hidden = true;
    if (restoreFocus) (focusBeforePrivacy || $("#privacy-link"))?.focus();
  }
  $("#privacy-link")?.addEventListener("click", (event) => {
    event.preventDefault();
    focusBeforePrivacy = document.activeElement;
    if (privacyPanel) {
      privacyPanel.hidden = false;
      privacyClose?.focus();
    }
    closeMenu();
  });
  privacyClose?.addEventListener("click", () => closePrivacy());
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (privacyPanel && !privacyPanel.hidden) closePrivacy();
      else closeMenu(true);
    }
    if (event.key !== "Tab") return;
    const container = privacyPanel && !privacyPanel.hidden ? privacyPanel : (navigation?.classList.contains("open") ? navigation : null);
    if (!container) return;
    const items = focusableWithin(container);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault(); last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault(); first.focus();
    }
  });

  const consentKey = "eiffels-gambit-notice-v1";
  const notice = $("#cookie-notice");
  try {
    if (localStorage.getItem(consentKey) !== "dismissed" && notice) notice.hidden = false;
  } catch (_) {}
  $("#cookie-dismiss")?.addEventListener("click", () => {
    if (notice) notice.hidden = true;
    try { localStorage.setItem(consentKey, "dismissed"); } catch (_) {}
  });

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }
  function renderProjects(items) {
    const target = $(".project-grid");
    if (!target || !Array.isArray(items)) return;
    const fragment = document.createDocumentFragment();
    items.forEach((item, index) => {
      const article = element("article");
      if (item.id) article.id = item.id;
      article.append(element("span", "project-number", String(index + 1).padStart(2, "0")));
      const body = element("div");
      body.append(element("h3", "", item.title), element("p", "", item.description));
      const labels = { proposal: "PROPOSTA", active: "EM CURSO", completed: "CONCLUÍDO", paused: "SUSPENSO" };
      body.append(element("small", "", labels[item.status] || "POR CONFIRMAR"));
      article.append(body); fragment.append(article);
    });
    target.replaceChildren(fragment);
  }
  function renderMilestones(items) {
    const target = $(".timeline");
    if (!target || !Array.isArray(items)) return;
    const fragment = document.createDocumentFragment();
    const labels = { current: "MARCO ACTUAL", planned: "EM PREPARAÇÃO", future: "OBJECTIVO FUTURO" };
    items.forEach((item) => {
      const article = element("article");
      article.append(element("span", "timeline-year", item.dateLabel));
      const body = element("div");
      body.append(element("h3", "", item.title), element("p", "", item.description), element("small", "", labels[item.state] || "PERCURSO"));
      article.append(body); fragment.append(article);
    });
    target.replaceChildren(fragment);
  }
  function renderGoals(items) {
    const target = $(".goals-grid");
    if (!target || !Array.isArray(items)) return;
    const fragment = document.createDocumentFragment();
    items.forEach((item, index) => {
      const article = element("article");
      article.append(element("b", "", String(index + 1).padStart(2, "0")));
      article.append(element("h3", "", item.title), element("p", "", item.description));
      fragment.append(article);
    });
    target.replaceChildren(fragment);
  }
  function renderNotices(items) {
    const target = $("#notice-list");
    if (!target || !Array.isArray(items)) return;
    const published = items.filter((item) => item && item.status === "published");
    if (!published.length) {
      target.replaceChildren(element("p", "notice-empty", "Não existem avisos publicados neste momento."));
      return;
    }
    const fragment = document.createDocumentFragment();
    published.forEach((item) => {
      const article = element("article", "notice-item");
      const meta = element("div", "notice-meta");
      meta.append(element("span", "", item.category || "COMUNICADO"));
      if (item.date) meta.append(element("time", "", item.date));
      article.append(meta, element("h2", "", item.title), element("p", "", item.description));
      fragment.append(article);
    });
    target.replaceChildren(fragment);
  }
  function renderAchievements(items) {
    const target = $("#achievement-records");
    const emptyState = $(".achievement-note");
    if (!target || !Array.isArray(items)) return;
    const verified = items.filter((item) => item.status === "verified" && typeof item.source === "string" && /^https:\/\//.test(item.source));
    target.replaceChildren();
    if (!verified.length) {
      if (emptyState) emptyState.hidden = false;
      target.hidden = true;
      return;
    }
    if (emptyState) emptyState.hidden = true;
    target.hidden = false;
    const fragment = document.createDocumentFragment();
    verified.forEach((item) => {
      const article = element("article", "achievement-record");
      const meta = element("div", "achievement-record-meta");
      meta.append(element("span", "", item.category), element("time", "", item.date));
      article.append(meta, element("h3", "", item.title), element("p", "", item.description));
      const source = element("a", "achievement-source", "Consultar fonte");
      source.href = item.source; source.target = "_blank"; source.rel = "noopener noreferrer";
      article.append(source); fragment.append(article);
    });
    target.append(fragment);
  }
  async function loadClubContent() {
    try {
      const response = await fetch(new URL("data/clube.json", document.baseURI), { cache: "no-cache", headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error("HTTP " + response.status);
      const data = await response.json();
      const keys = ["projects", "milestones", "achievements", "goals", "notices"];
      if (!data || data.schemaVersion !== 1 || keys.some((key) => !Array.isArray(data[key]))) throw new Error("Estrutura de conteúdo inválida.");
      const required = {
        projects: ["title", "description", "status"],
        milestones: ["dateLabel", "title", "description", "state"],
        achievements: ["date", "title", "description", "category", "source"],
        goals: ["title", "description"],
      };
      for (const key of keys) {
        const seen = new Set();
        for (const item of data[key]) {
          if (!item || typeof item !== "object" || Array.isArray(item) || typeof item.id !== "string" || !item.id.trim() || seen.has(item.id)) throw new Error("Registo inválido em " + key + ".");
          seen.add(item.id);
          for (const field of required[key]) if (typeof item[field] !== "string" || !item[field].trim()) throw new Error("Campo " + field + " inválido em " + key + ".");
          if (key === "achievements") {
            let source;
            try { source = new URL(item.source); } catch { throw new Error("Fonte de conquista inválida."); }
            if (item.status !== "verified" || source.protocol !== "https:") throw new Error("Conquista sem verificação ou fonte segura.");
          }
        }
      }
      renderProjects(data.projects);
      renderMilestones(data.milestones);
      renderGoals(data.goals);
      renderAchievements(data.achievements);\n      renderNotices(data.notices);
    } catch (error) {
      console.error("Não foi possível carregar os dados do clube. O HTML de reserva foi mantido.", error);
    }
  }
  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());
  loadClubContent();

  // Tema persistente, independente da navegação entre páginas.
  const themeKey = "eiffels-gambit-theme-v1";
  const themeButton = $("#theme-toggle");
  function applyTheme(theme) {
    const dark = theme === "dark";
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    if (themeButton) {
      themeButton.setAttribute("aria-pressed", String(dark));
      $(".theme-toggle-label", themeButton).textContent = dark ? "Modo claro" : "Modo escuro";
      $(".theme-toggle-state", themeButton).textContent = dark ? "Activado" : "Desactivado";
    }
    const metaTheme = $('meta[name="theme-color"]');
    if (metaTheme) metaTheme.content = dark ? "#101412" : "#00675D";
  }
  let savedTheme = "light";
  try { savedTheme = localStorage.getItem(themeKey) === "dark" ? "dark" : "light"; } catch (_) {}
  applyTheme(savedTheme);
  themeButton?.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    try { localStorage.setItem(themeKey, next); } catch (_) {}
  });
  $("#drawer-privacy-link")?.addEventListener("click", (event) => {
    event.preventDefault();
    focusBeforePrivacy = document.activeElement;
    if (privacyPanel) { privacyPanel.hidden = false; privacyClose?.focus(); }
    closeMenu();
  });
})();