import { renderCatalogView } from "../views/catalogView.js";
import { renderProductView } from "../views/productView.js";
import { renderCartView } from "../views/cartView.js";

const appContainer = document.getElementById("app");

export function navigateTo(url) {
  window.history.pushState(null, "", url);
  resolveRoute();
}

export function resolveRoute() {
  const path = window.location.pathname;

  if (path === "/" || path === "/index.html") {
    renderCatalogView(appContainer);
  } else if (path === "/cart") {
    renderCartView(appContainer);
  } else if (path.startsWith("/product/")) {
    const id = path.replace("/product/", "").split("/")[0];
    renderProductView(appContainer, id);
  } else {
    window.history.replaceState(null, "", "/");
    renderCatalogView(appContainer);
  }

  window.scrollTo({ top: 0, behavior: "instant" });
}

export function initRouter() {
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[data-link]");
    if (!link) return;

    event.preventDefault();
    navigateTo(link.getAttribute("href"));
  });

  window.addEventListener("popstate", resolveRoute);
  resolveRoute();
}