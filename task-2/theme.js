const toggleBtn = document.getElementById("theme-toggle");
const root = document.documentElement;

const savedTheme = localStorage.getItem("theme");
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
const initialTheme = savedTheme || (prefersDark ? "dark" : "light");

function applyTheme(theme) {
  root.setAttribute("data-theme", theme);
  localStorage.setItem("theme", theme);
  if (toggleBtn) {
    toggleBtn.setAttribute("aria-pressed", String(theme === "dark"));
    toggleBtn.textContent = theme === "dark" ? "Light Mode" : "Dark Mode";
  }
}

applyTheme(initialTheme);

if (toggleBtn) {
  toggleBtn.addEventListener("click", () => {
    const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
  });
}