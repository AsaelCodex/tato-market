import * as Dialog from "@radix-ui/react-dialog";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Package, X } from "lucide-react";

import { useAuth } from "@/context/auth-context";
import { ordersApi, type OrderStatus } from "@/lib/api";
import { formatPrice } from "@/lib/marketplace";

interface OrdersDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const STATUS_STYLES: Record<OrderStatus, string> = {
  pendiente: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  enviado: "bg-sky-500/15 text-sky-600 dark:text-sky-400",
  entregado: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
};

export function OrdersDialog({ open, onOpenChange }: OrdersDialogProps) {
  const { token, isAuthenticated } = useAuth();

  const ordersQuery = useQuery({
    queryKey: ["mis-pedidos", token],
    queryFn: () => ordersApi.getMyOrders(token!),
    enabled: open && isAuthenticated && Boolean(token),
  });

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 flex max-h-[85dvh] w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 flex-col rounded-3xl border border-border bg-popover p-6 shadow-2xl focus:outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95">
          <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
            <div>
              <Dialog.Title className="font-display text-2xl font-extrabold">
                Mis pedidos
              </Dialog.Title>
              <Dialog.Description className="mt-1 text-xs text-muted-foreground">
                Historial de compras registradas en tu cuenta.
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted-foreground transition hover:bg-secondary/15 hover:text-foreground"
                aria-label="Cerrar"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>

          <div className="mt-4 flex-1 overflow-y-auto pr-1">
            {ordersQuery.isLoading ? (
              <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                Cargando pedidos…
              </div>
            ) : ordersQuery.isError ? (
              <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
                {ordersQuery.error.message}
              </div>
            ) : !ordersQuery.data || ordersQuery.data.length === 0 ? (
              <div className="flex min-h-48 flex-col items-center justify-center text-center">
                <div className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/15 text-primary">
                  <Package className="h-7 w-7" aria-hidden="true" />
                </div>
                <p className="mt-4 font-display text-lg font-bold">Todavía no tienes pedidos</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Agrega productos al carrito y confirma tu primer pedido.
                </p>
              </div>
            ) : (
              <ul className="space-y-4">
                {ordersQuery.data.map((order) => (
                  <li
                    key={order._id}
                    className="rounded-2xl border border-border bg-background/45 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-mono text-xs text-muted-foreground">
                          Pedido #{order._id.slice(-8).toUpperCase()}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(order.fecha).toLocaleString("es-DO")}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${STATUS_STYLES[order.estado]}`}
                      >
                        {order.estado}
                      </span>
                    </div>

                    <ul className="mt-3 space-y-1.5 border-t border-border pt-3 text-sm">
                      {order.items.map((item) => (
                        <li
                          key={`${order._id}-${item.producto}`}
                          className="flex items-center justify-between gap-2"
                        >
                          <span className="truncate">
                            {item.cantidad}× {item.nombre}
                          </span>
                          <span className="shrink-0 font-semibold">
                            {formatPrice(item.precio * item.cantidad)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                      <span className="text-xs font-semibold text-muted-foreground">Total</span>
                      <span className="font-display text-lg font-extrabold text-price">
                        {formatPrice(order.total)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
