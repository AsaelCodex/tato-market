import { Check, Plus, X } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";

import { useCart } from "@/context/cart-context";
import type { Product } from "@/data/products";
import { formatPrice } from "@/lib/marketplace";

interface ProductDialogProps {
  product: Product | null;
  onClose: () => void;
}

export function ProductDialog({ product, onClose }: ProductDialogProps) {
  const { addItem, setCartOpen } = useCart();

  return (
    <Dialog.Root open={product !== null} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-background/85 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        {product && (
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 grid max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-4xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl border border-border bg-popover shadow-2xl focus:outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 md:grid-cols-[1.05fr_0.95fr] md:overflow-hidden">
            <Dialog.Close asChild>
              <button
                type="button"
                className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-background/80 text-foreground backdrop-blur transition hover:bg-secondary hover:text-secondary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="Cerrar detalles"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </Dialog.Close>
            <div className="relative min-h-64 overflow-hidden bg-muted md:min-h-[520px]">
              <img
                src={product.image}
                alt={product.name}
                className="absolute inset-0 h-full w-full object-cover"
                style={{ objectPosition: product.imagePosition ?? "center" }}
              />
            </div>
            <div className="flex flex-col p-6 md:overflow-y-auto md:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">
                {product.category}
              </p>
              <Dialog.Title className="mt-3 pr-8 font-display text-3xl font-extrabold leading-tight tracking-[-0.035em] text-popover-foreground">
                {product.name}
              </Dialog.Title>
              <p className="mt-3 text-2xl font-extrabold text-price">
                {formatPrice(product.price)}
              </p>
              <Dialog.Description className="mt-5 text-sm leading-7 text-muted-foreground">
                {product.description}
              </Dialog.Description>
              {product.features.length > 0 && (
                <ul className="mt-5 space-y-2.5 text-sm text-foreground">
                  {product.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2.5">
                      <Check className="h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
                      {feature}
                    </li>
                  ))}
                </ul>
              )}
              {typeof product.stock === "number" && (
                <p className="mt-5 text-xs font-semibold text-muted-foreground">
                  Disponibilidad:{" "}
                  <span className="text-foreground">
                    {product.stock > 0 ? `${product.stock} en stock` : "Agotado"}
                  </span>
                </p>
              )}
              <div className="mt-auto pt-7">
                <button
                  type="button"
                  disabled={(product.stock ?? 1) <= 0}
                  onClick={() => addItem(product.id)}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-extrabold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  {(product.stock ?? 1) <= 0 ? "Sin stock" : "Agregar al carrito"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    setCartOpen(true);
                  }}
                  className="mt-2 h-11 w-full rounded-xl border border-input px-5 text-sm font-bold text-foreground transition hover:border-secondary/60 hover:bg-secondary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Ir al carrito
                </button>
              </div>
            </div>
          </Dialog.Content>
        )}
      </Dialog.Portal>
    </Dialog.Root>
  );
}
