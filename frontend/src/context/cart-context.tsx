import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
} from "react";
import { ShoppingBag } from "lucide-react";

import type { Product } from "@/data/products";
import {
  CART_STORAGE_KEY,
  cartReducer,
  getCartSubtotal,
  sanitizeCart,
  type CartItems,
} from "@/lib/marketplace";

interface CartContextValue {
  catalog: Product[];
  items: CartItems;
  count: number;
  subtotal: number;
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addItem: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function readRawCart(): CartItems {
  try {
    const saved = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!saved) return {};
    const parsed = JSON.parse(saved) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const entries = Object.entries(parsed).flatMap(([id, qty]) => {
      if (typeof qty !== "number" || !Number.isFinite(qty)) return [];
      const safeQty = Math.min(99, Math.max(0, Math.floor(qty)));
      return safeQty > 0 ? [[id, safeQty] as const] : [];
    });
    return Object.fromEntries(entries);
  } catch {
    return {};
  }
}

export function CartProvider({ catalog, children }: { catalog: Product[]; children: ReactNode }) {
  const [items, dispatch] = useReducer(cartReducer, {});
  const [isReady, setIsReady] = useState(false);
  const [isCartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    dispatch({ type: "replace", items: readRawCart() });
    setIsReady(true);
  }, []);

  useEffect(() => {
    if (!isReady || catalog.length === 0) return;
    const sanitized = sanitizeCart(items, catalog);
    const sameLength = Object.keys(sanitized).length === Object.keys(items).length;
    const sameValues =
      sameLength && Object.entries(sanitized).every(([id, qty]) => items[id] === qty);
    if (!sameValues) {
      dispatch({ type: "replace", items: sanitized });
    }
  }, [catalog, isReady, items]);

  useEffect(() => {
    if (!isReady) return;
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [isReady, items]);

  const value = useMemo<CartContextValue>(() => {
    const count = Object.values(items).reduce((total, quantity) => total + quantity, 0);

    return {
      catalog,
      items,
      count,
      subtotal: getCartSubtotal(items, catalog),
      isCartOpen,
      setCartOpen,
      addItem: (productId) => {
        const product = catalog.find((item) => item.id === productId);
        const currentQty = items[productId] ?? 0;
        const maxStock = product?.stock ?? 99;
        if (maxStock <= 0 || currentQty >= maxStock) return;
        dispatch({ type: "add", productId });
      },
      setQuantity: (productId, quantity) => {
        const product = catalog.find((item) => item.id === productId);
        const maxStock = product?.stock ?? 99;
        dispatch({ type: "set-quantity", productId, quantity: Math.min(quantity, maxStock) });
      },
      removeItem: (productId) => dispatch({ type: "remove", productId }),
      clearCart: () => dispatch({ type: "clear" }),
    };
  }, [catalog, isCartOpen, items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart debe usarse dentro de CartProvider");
  return context;
}

export function CartAnnouncement() {
  const { count } = useCart();
  return (
    <span className="sr-only" role="status" aria-live="polite">
      {count === 0
        ? "El carrito está vacío"
        : `${count} ${count === 1 ? "producto" : "productos"} en el carrito`}
    </span>
  );
}

export function EmptyCartIcon() {
  return <ShoppingBag aria-hidden="true" />;
}
