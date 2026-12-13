(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const menuButton = $(".menu-toggle");
  const navigation = $("#site-nav");
  function closeMenu() {
    navigation?.classList.remove("open");
    menuButton?.setAttribute("aria-expanded", "false");
    menuButton?.setAttribute("aria-label", "Abrir navegação");
  }
  menuButton?.addEventListener("click", () => {
    const open = !navigation.classList.contains("open");
    navigation.classList.toggle("open", open);
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Fechar navegação" : "Abrir navegação");
  });
  navigation?.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeMenu();
      $("#privacy-panel")?.setAttribute("hidden", "");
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