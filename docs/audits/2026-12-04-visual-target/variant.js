// Visual target, 2026-12-04: picks the variant, the scheme and the open
// state from the query string. Not part of Cirth.
//   ?variant=bevel|flat|layered|current  (default bevel)
//   &theme=light|dark                    (default light)
//   &state=screen|dialog|none            (default screen)
(() => {
  const q = new URLSearchParams(location.search);
  const variant = q.get("variant") || "bevel";
  const theme = q.get("theme") || "light";
  const state = q.get("state") || "screen";
  document.documentElement.dataset.theme = theme;
  document.documentElement.dataset.variant = variant;
  const common = document.getElementById("target-common");
  const sheet = document.getElementById("target-variant");
  if (variant === "current") {
    common.remove();
    sheet.remove();
  } else {
    sheet.href = `target/${variant}.css`;
  }
  // The toast opens, then its live region receives the message.
  const toast = () => {
    const panel = document.getElementById("toast");
    const message = document.getElementById("toast-message");
    if (panel.matches(":popover-open")) panel.hidePopover();
    message.textContent = "";
    panel.showPopover();
    requestAnimationFrame(() => {
      message.innerHTML = "<strong>Deployment started.</strong> checkout-api 4.19.0 is rolling out to production.";
    });
  };
  window.__toast = toast;
  addEventListener("DOMContentLoaded", () => {
    const dialog = document.getElementById("confirm-rollback");
    document.getElementById("rollback-link").addEventListener("click", () => dialog.showModal());
    document.getElementById("new-deployment").addEventListener("click", toast);
    // Button commands where the browser does not run them (Cirth's floor
    // predates them): the fallback documented on the Modal page.
    if (!("command" in HTMLButtonElement.prototype)) {
      for (const button of document.querySelectorAll("button[commandfor]")) {
        button.addEventListener("click", () => {
          const target = document.getElementById(button.getAttribute("commandfor"));
          if (!(target instanceof HTMLDialogElement)) return;
          const command = button.getAttribute("command");
          if (command === "show-modal") target.showModal();
          if (command === "close") target.close();
          // requestClose() returns undefined, so `?? close()` would always
          // close; the Modal page's snippet has that defect (see README).
          if (command === "request-close") {
            if (target.requestClose) target.requestClose();
            else target.close();
          }
        });
      }
    }
    if (state === "screen") {
      document.getElementById("bulk-menu").open = true;
      document.getElementById("concurrency-help").showPopover();
      toast();
    } else if (state === "dialog") {
      dialog.showModal();
    }
  });
})();
