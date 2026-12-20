const API_BASE = "https://dummyjson.com/products";
let productCache = null;

export async function fetchProducts() {
  if (productCache) return productCache;

  const url = `${API_BASE}?limit=24&select=id,title,price,category,rating,thumbnail,description,stock,brand`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to load catalog (HTTP ${response.status}).`);
  }

  const data = await response.json();
  productCache = data.products || [];
  return productCache;
}

export async function fetchProductById(id) {
  if (productCache) {
    const cached = productCache.find((item) => String(item.id) === String(id));
    if (cached) return cached;
  }

  const response = await fetch(`${API_BASE}/${encodeURIComponent(id)}`);
  if (!response.ok) {
    throw new Error(`Product not found (HTTP ${response.status}).`);
  }

  return response.json();
}