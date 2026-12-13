(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const menuButton = $(".menu-toggle");
  const navigation = $("#site-nav");
  const backdrop = $(".nav-backdrop");
  function closeMenu() {
    navigation?.classList.remove("open");
    document.body.classList.remove("nav-open");
    menuButton?.setAttribute("aria-expanded", "false");
    menuButton?.setAttribute("aria-label", "Abrir navegação");
    navigation?.setAttribute("aria-hidden", "true");
    if (backdrop) backdrop.hidden = true;
  }
  function openMenu() {
    navigation?.classList.add("open");
    document.body.classList.add("nav-open");
    menuButton?.setAttribute("aria-expanded", "true");
    menuButton?.setAttribute("aria-label", "Fechar navegação");
    navigation?.setAttribute("aria-hidden", "false");
    if (backdrop) backdrop.hidden = false;
    $(".nav-close")?.focus();
  }
  menuButton?.addEventListener("click", () => {
    if (navigation?.classList.contains("open")) closeMenu();
    else openMenu();
  });
  $(".nav-close")?.addEventListener("click", closeMenu);
  backdrop?.addEventListener("click", closeMenu);
  navigation?.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeMenu();
      if (privacyPanel) privacyPanel.hidden = true;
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

  const privacyPanel = $(".privacy-panel");
  $("#privacy-link")?.addEventListener("click", event => {
    event.preventDefault();
    privacyPanel.hidden = false;
    closeMenu();
  });
  $(".privacy-close")?.addEventListener("click", () => { privacyPanel.hidden = true; });

  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());
})();