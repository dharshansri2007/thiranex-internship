import { fetchProducts } from "../services/api.js";
import { addToCart } from "../state/cartStore.js";

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[ch]));
}

export async function renderCatalogView(container) {
  container.innerHTML = `<p class="status-box" role="status">Loading product catalog...</p>`;

  try {
    const products = await fetchProducts();
    const categories = ["all", ...new Set(products.map((p) => p.category))];

    let activeCategory = "all";
    let searchQuery = "";

    container.innerHTML = `
      <section class="hero-bar">
        <div>
          <p class="eyebrow">Production SPA Capstone</p>
          <h1>Product Catalog</h1>
        </div>
        <div class="search-wrap">
          <label for="catalog-search" class="sr-only">Search products</label>
          <input type="search" id="catalog-search" placeholder="Search products..." autocomplete="off">
        </div>
      </section>

      <div id="category-bar" class="category-bar" role="group" aria-label="Filter by category">
        ${categories
          .map(
            (cat) => `
            <button type="button" class="pill${cat === "all" ? " active" : ""}" data-category="${escapeHtml(cat)}">
              ${escapeHtml(cat.replace(/-/g, " "))}
            </button>`
          )
          .join("")}
      </div>

      <section id="product-grid" class="product-grid" aria-label="Products"></section>
    `;

    const gridEl = container.querySelector("#product-grid");
    const searchEl = container.querySelector("#catalog-search");
    const categoryBar = container.querySelector("#category-bar");

    function renderGrid() {
      const filtered = products.filter((p) => {
        const matchesCat = activeCategory === "all" || p.category === activeCategory;
        const matchesQuery = p.title.toLowerCase().includes(searchQuery);
        return matchesCat && matchesQuery;
      });

      if (filtered.length === 0) {
        gridEl.innerHTML = `<p class="status-box">No products match your filter.</p>`;
        return;
      }

      gridEl.innerHTML = filtered
        .map(
          (product) => `
          <article class="product-card">
            <a href="/product/${product.id}" data-link class="thumb-link">
              <img
                src="${escapeHtml(product.thumbnail)}"
                alt="${escapeHtml(product.title)}"
                loading="lazy"
                decoding="async"
                width="300"
                height="200"
              >
            </a>
            <div class="card-body">
              <p class="card-cat">${escapeHtml(product.category)}</p>
              <h2>
                <a href="/product/${product.id}" data-link>${escapeHtml(product.title)}</a>
              </h2>
              <div class="card-footer">
                <span class="price">$${product.price.toFixed(2)}</span>
                <button type="button" class="btn-primary btn-sm" data-add-id="${product.id}">
                  Add to Cart
                </button>
              </div>
            </div>
          </article>`
        )
        .join("");
    }

    searchEl.addEventListener("input", (event) => {
      searchQuery = event.target.value.trim().toLowerCase();
      renderGrid();
    });

    categoryBar.addEventListener("click", (event) => {
      const btn = event.target.closest(".pill");
      if (!btn) return;

      activeCategory = btn.dataset.category;
      categoryBar.querySelectorAll(".pill").forEach((el) => {
        el.classList.toggle("active", el === btn);
      });
      renderGrid();
    });

    gridEl.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-add-id]");
      if (!btn) return;

      const product = products.find((p) => String(p.id) === btn.dataset.addId);
      if (!product) return;

      addToCart(product);
      btn.textContent = "Added";
      setTimeout(() => {
        btn.textContent = "Add to Cart";
      }, 900);
    });

    renderGrid();
  } catch (error) {
    container.innerHTML = `
      <div class="status-box error" role="alert">
        ${escapeHtml(error.message || "Could not load products. Please refresh.")}
      </div>
    `;
  }
}