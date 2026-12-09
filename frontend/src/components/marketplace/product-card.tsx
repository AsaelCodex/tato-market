import { Plus } from "lucide-react";

import { useCart } from "@/context/cart-context";
import { formatPrice } from "@/lib/marketplace";
import type { Product } from "@/data/products";

interface ProductCardProps {
  product: Product;
  onDetails: (product: Product) => void;
}

export function ProductCard({ product, onDetails }: ProductCardProps) {
  const { addItem } = useCart();
  const outOfStock = (product.stock ?? 1) <= 0;

  return (
    <article className="group grid h-[520px] grid-rows-[minmax(0,65%)_minmax(0,35%)] overflow-hidden rounded-3xl border border-border bg-card shadow-card transition duration-300 hover:-translate-y-1 hover:border-primary/45 hover:shadow-card-hover">
      <button
        type="button"
        onClick={() => onDetails(product)}
        className="relative min-h-0 w-full overflow-hidden bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        aria-label={`Ver foto y detalles de ${product.name}`}
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          width={1000}
          height={800}
          className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.035]"
          style={{ objectPosition: product.imagePosition ?? "center" }}
        />
        <span className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-card/35 to-transparent" />
      </button>

      <div className="flex min-h-0 flex-col p-3">
        <h2 className="line-clamp-2 min-h-[2.3em] font-display text-[1.25rem] font-bold leading-[1.15] tracking-[-0.02em] text-card-foreground">
          {product.name}
        </h2>
        <p className="mt-1 text-[1.0625rem] font-extrabold leading-5 text-price">
          {formatPrice(product.price)}
        </p>
        <div className="mt-2 grid h-9 shrink-0 grid-cols-2 gap-2 text-[0.875rem]">
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => addItem(product.id)}
            className="flex min-w-0 items-center justify-center gap-1 rounded-lg bg-primary px-1 font-extrabold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-not-allowed disabled:opacity-50"
            aria-label={`Agregar ${product.name} al carrito`}
          >
            {!outOfStock && (
              <Plus className="hidden h-4 w-4 shrink-0 min-[640px]:block" aria-hidden="true" />
            )}
            <span className="truncate">{outOfStock ? "Sin stock" : "Agregar"}</span>
          </button>
          <button
            type="button"
            onClick={() => onDetails(product)}
            className="min-w-0 rounded-lg border border-input px-1 font-bold text-foreground transition hover:border-secondary/60 hover:bg-secondary/10 hover:text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <span className="truncate">Ver detalles</span>
          </button>
        </div>
        <p className="mt-auto line-clamp-2 shrink-0 pt-2 text-[0.75rem] leading-[1.25rem] text-muted-foreground">
          {product.shortDescription}
        </p>
      </div>
    </article>
  );
}
