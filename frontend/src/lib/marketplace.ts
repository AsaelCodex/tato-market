import { products, type Category, type Product } from "@/data/products";

export type CartItems = Record<string, number>;

export type CartAction =
  | { type: "add"; productId: string }
  | { type: "set-quantity"; productId: string; quantity: number }
  | { type: "remove"; productId: string }
  | { type: "clear" }
  | { type: "replace"; items: CartItems };

export const CART_STORAGE_KEY = "mercado-nexo-carrito-v1";

export function formatPrice(value: number) {
  return new Intl.NumberFormat("es-DO", {
    style: "currency",
    currency: "DOP",
    maximumFractionDigits: 0,
  }).format(value);
}

function normalizeSearch(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLocaleLowerCase("es-DO");
}

export function filterProducts(catalog: Product[], query: string, category: Category | "Todos") {
  const normalizedQuery = normalizeSearch(query);

  return catalog.filter((product) => {
    const matchesCategory = category === "Todos" || product.category === category;
    const searchable = normalizeSearch(
      `${product.name} ${product.category} ${product.shortDescription} ${product.description}`,
    );

    return matchesCategory && (!normalizedQuery || searchable.includes(normalizedQuery));
  });
}

export function cartReducer(items: CartItems, action: CartAction): CartItems {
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

export function getCartSubtotal(items: CartItems, catalog: Product[] = products) {
  return catalog.reduce((total, product) => {
    return total + product.price * (items[product.id] ?? 0);
  }, 0);
}

export function sanitizeCart(value: unknown, catalog?: Product[]): CartItems {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};

  const validIds = catalog
    ? new Set(catalog.map((product) => product.id))
    : new Set(products.map((product) => product.id));
  const entries = Object.entries(value).flatMap(([id, quantity]) => {
    if (!validIds.has(id) || typeof quantity !== "number" || !Number.isFinite(quantity)) {
      return [];
    }
    const safeQuantity = Math.min(99, Math.max(0, Math.floor(quantity)));
    return safeQuantity > 0 ? [[id, safeQuantity] as const] : [];
  });

  return Object.fromEntries(entries);
}
