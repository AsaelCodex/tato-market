import { products } from "@/data/products";

export const CART_STORAGE_KEY = "mercado-nexo-carrito-v1";
const dop = new Intl.NumberFormat("es-DO", {
  style: "currency",
  currency: "DOP",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatPrice(value) {
  return dop.format(value);
}
function normalizeSearch(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLocaleLowerCase("es-DO");
}
export function filterProducts(catalog, query, category) {
  const normalizedQuery = normalizeSearch(query);

  return catalog.filter((product) => {
    const matchesCategory = category === "Todos" || product.category === category;
    const searchable = normalizeSearch(
      `${product.name} ${product.category} ${product.shortDescription} ${product.description}`,
    );

    return matchesCategory && (!normalizedQuery || searchable.includes(normalizedQuery));
  });
}
export function cartReducer(items, action) {
  switch (action.type) {
    case "add":
      return { ...items, [action.productId]: (items[action.productId] ?? 0) + 1 };
    case "set-quantity": {
      if (action.quantity <= 0) {
        const next = { ...items };
        delete next[action.productId];
        return next;
      }
      return { ...items, [action.productId]: Math.min(99, Math.floor(action.quantity)) };
    }
    case "remove": {
      const next = { ...items };
      delete next[action.productId];
      return next;
    }
    case "clear":
      return {};
    case "replace":
      return action.items;
  }
}
export function getCartSubtotal(items, catalog = products) {
  return catalog.reduce((total, product) => {
    return total + product.price * (items[product.id] ?? 0);
  }, 0);
}
export function sanitizeCart(value, catalog) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};

  const validIds = catalog
    ? new Set(catalog.map((product) => product.id))
    : new Set(products.map((product) => product.id));
  const entries = Object.entries(value).flatMap(([id, quantity]) => {
    if (!validIds.has(id) || typeof quantity !== "number" || !Number.isFinite(quantity)) {
      return [];
    }
    const safeQuantity = Math.min(99, Math.max(0, Math.floor(quantity)));
    return safeQuantity > 0 ? [[id, safeQuantity]] : [];
  });

  return Object.fromEntries(entries);
}
