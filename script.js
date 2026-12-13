(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const menuButton = $(".menu-toggle");
  const navigation = $("#site-nav");
  const backdrop = $(".nav-backdrop");
  const privacyPanel = $(".privacy-panel");
  const privacyClose = $(".privacy-close");
  let focusBeforeMenu = null;
  let focusBeforePrivacy = null;
  let savedScrollY = 0;

  function lockPageScroll() {
    savedScrollY = window.scrollY || window.pageYOffset || 0;
    document.body.style.position = "fixed";
    document.body.style.top = "-" + savedScrollY + "px";
    document.body.style.left = "0";
    document.body.style.right = "0";
    document.body.style.width = "100%";
  }

  function unlockPageScroll() {
    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.left = "";
    document.body.style.right = "";
    document.body.style.width = "";
    window.scrollTo(0, savedScrollY);
  }

  function focusableWithin(container) {
    return [...container.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')]
      .filter((element) => !element.hidden && element.getAttribute("aria-hidden") !== "true");
  }

  function closeMenu({ restoreFocus = false } = {}) {
    const wasOpen = navigation?.classList.contains("open");
    navigation?.classList.remove("open");
    document.body.classList.remove("nav-open");
    if (navigation) {
      navigation.setAttribute("aria-hidden", "true");
      navigation.inert = true;
    }
    menuButton?.setAttribute("aria-expanded", "false");
    menuButton?.setAttribute("aria-label", "Abrir navegação");
    if (backdrop) backdrop.hidden = true;
    if (wasOpen) unlockPageScroll();
    if (restoreFocus && wasOpen) (focusBeforeMenu || menuButton)?.focus();
  }

  function openMenu() {
    if (!navigation || navigation.classList.contains("open")) return;
    focusBeforeMenu = document.activeElement;
    lockPageScroll();
    navigation.inert = false;
    navigation.setAttribute("aria-hidden", "false");
    navigation.classList.add("open");
    document.body.classList.add("nav-open");
    menuButton?.setAttribute("aria-expanded", "true");
    menuButton?.setAttribute("aria-label", "Fechar navegação");
    if (backdrop) backdrop.hidden = false;
    $(".nav-close")?.focus();
  }

  if (navigation) {
    navigation.inert = true;
    navigation.setAttribute("aria-hidden", "true");
  }
  menuButton?.addEventListener("click", () => {
    if (navigation?.classList.contains("open")) closeMenu({ restoreFocus: true });
    else openMenu();
  });
  $(".nav-close")?.addEventListener("click", () => closeMenu({ restoreFocus: true }));
  backdrop?.addEventListener("click", () => closeMenu({ restoreFocus: true }));
  navigation?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => closeMenu()));

  const sectionLinks = [...(navigation?.querySelectorAll('a[href^="#"]') || [])];
  const trackedSections = sectionLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && trackedSections.length) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        sectionLinks.forEach((link) => {
          const active = link.getAttribute("href") === "#" + entry.target.id;
          if (active) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-22% 0px -68% 0px", threshold: 0 });
    trackedSections.forEach((section) => sectionObserver.observe(section));
  }

  function closePrivacy({ restoreFocus = true } = {}) {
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
      else closeMenu({ restoreFocus: true });
    }
    if (event.key !== "Tab") return;
    if (privacyPanel && !privacyPanel.hidden) {
      const items = focusableWithin(privacyPanel);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first.focus();
      }
      return;
    }
    if (navigation?.classList.contains("open")) {
      const items = focusableWithin(navigation);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first.focus();
      }
    }
  });

  const consentKey = "eiffels-gambit-notice-v1";
  const notice = $("#cookie-notice");
  try {
    if (localStorage.getItem(consentKey) !== "dismissed" && notice) notice.hidden = false;
  } catch (_) { /* O site continua funcional sem armazenamento local. */ }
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
      article.append(body);
      fragment.append(article);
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
      article.append(body);
      fragment.append(article);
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
    const target = $(".notice-list");
    if (!target || !Array.isArray(items)) return;
    const published = items.filter((item) => item.status === "published");
    const fragment = document.createDocumentFragment();
    published.forEach((item, index) => {
      const article = element("article", "notice");
      article.append(element("span", "notice-number", String(index + 1).padStart(2, "0")));
      const body = element("div");
      body.append(element("small", "", item.category), element("h3", "", item.title), element("p", "", item.description));
      article.append(body);
      fragment.append(article);
    });
    target.replaceChildren(fragment);
  }

  function renderAchievements(items) {
    const target = $("#achievement-records");
    const emptyState = $(".achievement-note");
    if (!target || !Array.isArray(items)) return;
    target.replaceChildren();
    if (!items.length) {
      if (emptyState) emptyState.hidden = false;
      target.hidden = true;
      return;
    }
    if (emptyState) emptyState.hidden = true;
    target.hidden = false;
    const fragment = document.createDocumentFragment();
    items.filter((item) => item.status === "verified" && typeof item.source === "string" && /^https:\/\//.test(item.source)).forEach((item) => {
      const article = element("article", "achievement-record");
      const meta = element("div", "achievement-record-meta");
      meta.append(element("span", "", item.category), element("time", "", item.date));
      article.append(meta, element("h3", "", item.title), element("p", "", item.description));
      const source = element("a", "achievement-source", "Consultar fonte");
      source.href = item.source;
      source.target = "_blank";
      source.rel = "noopener noreferrer";
      article.append(source);
      fragment.append(article);
    });
    target.append(fragment);
  }

  async function loadClubContent() {
    try {
      const url = new URL("data/clube.json", document.baseURI);
      const response = await fetch(url, { cache: "no-cache", headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error("HTTP " + response.status);
      const data = await response.json();
      const keys = ["projects", "milestones", "achievements", "goals", "notices"];
      if (data.schemaVersion !== 1 || keys.some((key) => !Array.isArray(data[key]))) {
        throw new Error("Estrutura de conteúdo inválida.");
      }
      renderProjects(data.projects);
      renderMilestones(data.milestones);
      renderGoals(data.goals);
      renderAchievements(data.achievements);
      renderNotices(data.notices);
    } catch (_) {
      /* O conteúdo HTML inicial permanece disponível se a fonte de dados falhar. */
    }
  }

  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());
  loadClubContent();
})();