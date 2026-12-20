import { fetchProductById } from "../services/api.js";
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

export async function renderProductView(container, id) {
  container.innerHTML = `<p class="status-box" role="status">Loading product details...</p>`;

  try {
    const product = await fetchProductById(id);

    container.innerHTML = `
      <p class="breadcrumb"><a href="/" data-link>&larr; Back to Catalog</a></p>
      <article class="detail-layout">
        <div class="detail-media">
          <img
            src="${escapeHtml(product.thumbnail)}"
            alt="${escapeHtml(product.title)}"
            decoding="async"
            width="420"
            height="320"
          >
        </div>
        <div class="detail-info">
          <p class="eyebrow">${escapeHtml(product.category)}</p>
          <h1>${escapeHtml(product.title)}</h1>
          <p class="detail-price">$${product.price.toFixed(2)}</p>
          <p class="detail-meta">
            Rating: <strong>${product.rating} / 5</strong> &bull;
            Stock: <strong>${product.stock} available</strong>
          </p>
          <p class="detail-desc">${escapeHtml(product.description)}</p>
          <div class="detail-actions">
            <button type="button" id="detail-add-btn" class="btn-primary">Add to Cart</button>
            <a href="/cart" data-link class="btn-secondary">Go to Cart</a>
          </div>
        </div>
      </article>
    `;

    const addBtn = container.querySelector("#detail-add-btn");
    addBtn.addEventListener("click", () => {
      addToCart(product);
      addBtn.textContent = "Added to Cart";
      setTimeout(() => {
        addBtn.textContent = "Add to Cart";
      }, 1000);
    });
  } catch (error) {
    container.innerHTML = `
      <p class="breadcrumb"><a href="/" data-link>&larr; Back to Catalog</a></p>
      <div class="status-box error" role="alert">${escapeHtml(error.message)}</div>
    `;
  }
}