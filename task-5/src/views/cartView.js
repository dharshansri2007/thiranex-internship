import {
  getCart,
  getCartTotal,
  updateQuantity,
  removeFromCart,
  clearCart,
} from "../state/cartStore.js";

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[ch]));
}

export function renderCartView(container) {
  function draw(orderPlaced = false) {
    const items = getCart();

    if (orderPlaced) {
      container.innerHTML = `
        <section class="empty-cart">
          <h1>Order Confirmed</h1>
          <p>Thank you for testing the NovaCart checkout flow.</p>
          <a href="/" data-link class="btn-primary">Continue Shopping</a>
        </section>
      `;
      return;
    }

    if (items.length === 0) {
      container.innerHTML = `
        <section class="empty-cart">
          <h1>Your Cart is Empty</h1>
          <p>Browse the catalog and add products to see them here.</p>
          <a href="/" data-link class="btn-primary">Explore Catalog</a>
        </section>
      `;
      return;
    }

    const total = getCartTotal();

    container.innerHTML = `
      <p class="breadcrumb"><a href="/" data-link>&larr; Continue Shopping</a></p>
      <h1>Shopping Cart</h1>
      <div class="cart-layout">
        <ul id="cart-items" class="cart-list">
          ${items
            .map(
              (item) => `
              <li class="cart-item" data-id="${item.id}">
                <img src="${escapeHtml(item.thumbnail)}" alt="${escapeHtml(item.title)}" loading="lazy" width="72" height="72">
                <div class="cart-item-info">
                  <h2><a href="/product/${item.id}" data-link>${escapeHtml(item.title)}</a></h2>
                  <p class="price">$${item.price.toFixed(2)}</p>
                </div>
                <div class="qty-controls">
                  <button type="button" class="qty-btn" data-action="dec" aria-label="Decrease quantity">&minus;</button>
                  <span>${item.quantity}</span>
                  <button type="button" class="qty-btn" data-action="inc" aria-label="Increase quantity">+</button>
                </div>
                <button type="button" class="remove-btn" data-action="remove">Remove</button>
              </li>`
            )
            .join("")}
        </ul>

        <aside class="cart-summary">
          <h2>Order Summary</h2>
          <div class="summary-row">
            <span>Subtotal</span>
            <strong>$${total.toFixed(2)}</strong>
          </div>
          <div class="summary-row">
            <span>Shipping</span>
            <strong>Free</strong>
          </div>
          <hr>
          <div class="summary-row total">
            <span>Total</span>
            <strong>$${total.toFixed(2)}</strong>
          </div>
          <button type="button" id="checkout-btn" class="btn-primary full-width">Place Demo Order</button>
        </aside>
      </div>
    `;

    container.querySelector("#cart-items").addEventListener("click", (event) => {
      const btn = event.target.closest("[data-action]");
      if (!btn) return;

      const li = btn.closest(".cart-item");
      const id = Number(li.dataset.id);
      const action = btn.dataset.action;

      if (action === "inc") updateQuantity(id, 1);
      if (action === "dec") updateQuantity(id, -1);
      if (action === "remove") removeFromCart(id);
      draw();
    });

    container.querySelector("#checkout-btn").addEventListener("click", () => {
      clearCart();
      draw(true);
    });
  }

  draw();
}