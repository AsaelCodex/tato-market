import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { toast } from "sonner";

import { useAuth } from "@/context/auth-context";
import { useCart } from "@/context/cart-context";
import { ApiError, ordersApi } from "@/lib/api";
import { formatPrice } from "@/lib/marketplace";

interface CartDrawerProps {
  onOrderCreated?: () => void;
}

export function CartDrawer({ onOrderCreated }: CartDrawerProps) {
  const {
    catalog,
    items,
    subtotal,
    count,
    isCartOpen,
    setCartOpen,
    setQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const { token, isAuthenticated, setAuthModalOpen } = useAuth();
  const queryClient = useQueryClient();

  const cartProducts = catalog.filter((product) => (items[product.id] ?? 0) > 0);

  const createOrderMutation = useMutation({
    mutationFn: async () => {
      if (!token) throw new ApiError("Inicia sesión para confirmar tu pedido.", 401);
      const orderItems = cartProducts.map((product) => ({
        producto: product.id,
        cantidad: items[product.id] ?? 1,
      }));
      return ordersApi.create(orderItems, token);
    },
    onSuccess: (order) => {
      clearCart();
      setCartOpen(false);
      void queryClient.invalidateQueries({ queryKey: ["productos"] });
      void queryClient.invalidateQueries({ queryKey: ["mis-pedidos"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-pedidos"] });
      toast.success(`Pedido #${order._id.slice(-8).toUpperCase()} confirmado`);
      onOrderCreated?.();
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : "No se pudo crear el pedido");
    },
  });

  const handleCheckout = () => {
    if (!isAuthenticated) {
      toast.info("Inicia sesión para completar tu pedido");
      setAuthModalOpen(true);
      return;
    }
    createOrderMutation.mutate();
  };

  return (
    <Dialog.Root open={isCartOpen} onOpenChange={setCartOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-border bg-popover shadow-2xl focus:outline-none data-[state=open]:animate-in data-[state=open]:slide-in-from-right data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b border-border px-5 py-5 sm:px-6">
            <div className="min-w-0">
              <Dialog.Title className="truncate font-display text-2xl font-extrabold tracking-[-0.03em]">
                Tu carrito
              </Dialog.Title>
              <Dialog.Description className="mt-1 text-xs text-muted-foreground">
                {count === 0
                  ? "Agrega productos para hacer un pedido"
                  : `${count} ${count === 1 ? "artículo" : "artículos"} en tu carrito`}
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-input text-muted-foreground transition hover:border-secondary/60 hover:text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="Cerrar carrito"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>

          {cartProducts.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
              <div className="grid h-20 w-20 place-items-center rounded-3xl bg-secondary/12 text-secondary">
                <ShoppingBag className="h-9 w-9" aria-hidden="true" />
              </div>
              <h3 className="mt-6 font-display text-xl font-bold">Tu carrito está esperando</h3>
              <p className="mt-2 max-w-xs text-sm leading-6 text-muted-foreground">
                Agrega algo del catálogo y lo encontrarás aquí cuando regreses.
              </p>
              <Dialog.Close asChild>
                <button
                  type="button"
                  className="mt-6 h-11 rounded-xl bg-primary px-6 text-sm font-extrabold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Explorar catálogo
                </button>
              </Dialog.Close>
            </div>
          ) : (
            <>
              <ul
                className="flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6"
                aria-label="Productos en el carrito"
              >
                {cartProducts.map((product) => {
                  const quantity = items[product.id] ?? 0;
                  const maxQty = Math.min(99, product.stock ?? 99);
                  return (
                    <li
                      key={product.id}
                      className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-3 rounded-2xl border border-border bg-background/40 p-3"
                    >
                      <img
                        src={product.image}
                        alt=""
                        className="h-[4.5rem] w-[4.5rem] rounded-xl object-cover"
                      />
                      <div className="min-w-0">
                        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                          <h3 className="truncate text-sm font-bold">{product.name}</h3>
                          <button
                            type="button"
                            onClick={() => removeItem(product.id)}
                            className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-muted-foreground transition hover:bg-price/10 hover:text-price focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            aria-label={`Eliminar ${product.name}`}
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                        <p className="mt-0.5 text-sm font-extrabold text-price">
                          {formatPrice(product.price * quantity)}
                        </p>
                        <div className="mt-2 flex w-fit items-center rounded-lg border border-input">
                          <button
                            type="button"
                            onClick={() => setQuantity(product.id, quantity - 1)}
                            className="grid h-8 w-8 place-items-center rounded-l-md text-foreground transition hover:bg-secondary/15 hover:text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            aria-label={`Disminuir cantidad de ${product.name}`}
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span
                            className="grid h-8 w-8 place-items-center text-xs font-bold"
                            aria-label={`Cantidad: ${quantity}`}
                          >
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => setQuantity(product.id, quantity + 1)}
                            disabled={quantity >= maxQty}
                            className="grid h-8 w-8 place-items-center rounded-r-md text-foreground transition hover:bg-secondary/15 hover:text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40"
                            aria-label={`Aumentar cantidad de ${product.name}`}
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <div className="border-t border-border bg-background/35 p-5 sm:p-6">
                <div className="flex items-end justify-between gap-4">
                  <span className="text-sm text-muted-foreground">Total</span>
                  <span className="font-display text-2xl font-extrabold text-price">
                    {formatPrice(subtotal)}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-5 text-muted-foreground">
                  {isAuthenticated
                    ? "Al confirmar, el pedido se registra y se actualiza el stock."
                    : "Debes iniciar sesión para confirmar tu pedido."}
                </p>
                <button
                  type="button"
                  disabled={createOrderMutation.isPending}
                  onClick={handleCheckout}
                  className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-extrabold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {createOrderMutation.isPending && (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  )}
                  {isAuthenticated ? "Confirmar pedido" : "Iniciar sesión y pedir"}
                </button>
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
