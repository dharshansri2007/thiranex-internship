const STORAGE_KEY = "novacart_items_v1";
const listeners = new Set();

let cart = loadCart();

function loadCart() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function persist() {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  listeners.forEach((fn) => fn(cart));
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getCart() {
  return [...cart];
}

export function getCartCount() {
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

export function getCartTotal() {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

export function addToCart(product) {
  const existing = cart.find((item) => item.id === product.id);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      title: product.title,
      price: product.price,
      thumbnail: product.thumbnail,
      quantity: 1,
    });
  }
  persist();
}

export function updateQuantity(id, delta) {
  cart = cart
    .map((item) =>
      item.id === id ? { ...item, quantity: item.quantity + delta } : item
    )
    .filter((item) => item.quantity > 0);
  persist();
}

export function removeFromCart(id) {
  cart = cart.filter((item) => item.id !== id);
  persist();
}

export function clearCart() {
  cart = [];
  persist();
}