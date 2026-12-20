import "./style.css";
import { initRouter } from "./router/router.js";
import { getCartCount, subscribe } from "./state/cartStore.js";

const badgeEl = document.getElementById("cart-badge");
const themeBtn = document.getElementById("theme-toggle");
const root = document.documentElement;

function syncBadge() {
  badgeEl.textContent = String(getCartCount());
}

function applyTheme(theme) {
  root.setAttribute("data-theme", theme);
  window.localStorage.setItem("novacart_theme", theme);
  themeBtn.setAttribute("aria-pressed", String(theme === "dark"));
  themeBtn.textContent = theme === "dark" ? "Light" : "Dark";
}

const savedTheme = window.localStorage.getItem("novacart_theme");
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
applyTheme(savedTheme || (prefersDark ? "dark" : "light"));

themeBtn.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(next);
});

subscribe(syncBadge);
syncBadge();
initRouter();