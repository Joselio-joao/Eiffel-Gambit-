(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const menuButton = $(".menu-toggle");
  const navigation = $("#site-nav");
  const backdrop = $(".nav-backdrop");
  const privacyPanel = $(".privacy-panel");
  let focusBeforeMenu = null;

  function closeMenu({restoreFocus = false} = {}) {
    const wasOpen = navigation?.classList.contains("open");
    navigation?.classList.remove("open");
    document.body.classList.remove("nav-open");
    menuButton?.setAttribute("aria-expanded", "false");
    menuButton?.setAttribute("aria-label", "Abrir navegação");
    navigation?.setAttribute("aria-hidden", "true");
    if (backdrop) backdrop.hidden = true;
    if (restoreFocus && wasOpen) (focusBeforeMenu || menuButton)?.focus();
  }
  function openMenu() {
    focusBeforeMenu = document.activeElement;
    navigation?.classList.add("open");
    document.body.classList.add("nav-open");
    menuButton?.setAttribute("aria-expanded", "true");
    menuButton?.setAttribute("aria-label", "Fechar navegação");
    navigation?.setAttribute("aria-hidden", "false");
    if (backdrop) backdrop.hidden = false;
    $(".nav-close")?.focus();
  }
  menuButton?.addEventListener("click", () => {
    if (navigation?.classList.contains("open")) closeMenu({restoreFocus: true});
    else openMenu();
  });
  $(".nav-close")?.addEventListener("click", () => closeMenu({restoreFocus: true}));
  backdrop?.addEventListener("click", () => closeMenu({restoreFocus: true}));
  navigation?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => closeMenu()));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeMenu({restoreFocus: true});
      if (privacyPanel) privacyPanel.hidden = true;
    }
    if (event.key === "Tab" && navigation?.classList.contains("open")) {
      const focusable = [...navigation.querySelectorAll('a[href],button:not([disabled])')];
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first.focus();
      }
    }
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 680) closeMenu();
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
  $("#privacy-link")?.addEventListener("click", event => {
    event.preventDefault();
    if (privacyPanel) privacyPanel.hidden = false;
    closeMenu();
  });
  $(".privacy-close")?.addEventListener("click", () => {
    if (privacyPanel) privacyPanel.hidden = true;
  });
  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());
})();