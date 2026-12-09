import { useMemo, useState } from "react";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { AlertTriangle, Loader2, RotateCcw, SearchX } from "lucide-react";
import { Toaster } from "sonner";

import { AdminDialog } from "@/components/marketplace/admin-dialog";
import { AuthDialog } from "@/components/marketplace/auth-dialog";
import { CartDrawer } from "@/components/marketplace/cart-drawer";
import { MarketplaceHeader } from "@/components/marketplace/marketplace-header";
import { OrdersDialog } from "@/components/marketplace/orders-dialog";
import { ProductCard } from "@/components/marketplace/product-card";
import { ProductDialog } from "@/components/marketplace/product-dialog";
import { AuthProvider } from "@/context/auth-context";
import { CartAnnouncement, CartProvider } from "@/context/cart-context";
import type { Category, Product } from "@/data/products";
import { productsApi } from "@/lib/api";
import { filterProducts } from "@/lib/marketplace";

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Storefront />
        <Toaster richColors position="bottom-right" />
      </AuthProvider>
    </QueryClientProvider>
  );
}

function Storefront() {
  const productsQuery = useQuery({
    queryKey: ["productos"],
    queryFn: () => productsApi.list(),
  });

  const catalog = useMemo(() => productsQuery.data ?? [], [productsQuery.data]);

  return (
    <CartProvider catalog={catalog}>
      <Marketplace
        catalog={catalog}
        isLoading={productsQuery.isLoading}
        errorMessage={productsQuery.isError ? productsQuery.error.message : null}
        onRetry={() => void productsQuery.refetch()}
      />
    </CartProvider>
  );
}

interface MarketplaceProps {
  catalog: Product[];
  isLoading: boolean;
  errorMessage: string | null;
  onRetry: () => void;
}

function Marketplace({ catalog, isLoading, errorMessage, onRetry }: MarketplaceProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "Todos">("Todos");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isOrdersOpen, setOrdersOpen] = useState(false);
  const [isAdminOpen, setAdminOpen] = useState(false);

  const availableCategories = useMemo(
    () => Array.from(new Set(catalog.map((product) => product.category))),
    [catalog],
  );

  const activeCategory =
    category === "Todos" || availableCategories.includes(category) ? category : "Todos";

  const visibleProducts = useMemo(
    () => filterProducts(catalog, query, activeCategory),
    [activeCategory, catalog, query],
  );

  const resetFilters = () => {
    setQuery("");
    setCategory("Todos");
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <a
        href="#catalogo"
        className="fixed left-4 top-3 z-[100] -translate-y-24 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground transition focus:translate-y-0"
      >
        Saltar al catálogo
      </a>
      <MarketplaceHeader
        query={query}
        onQueryChange={setQuery}
        onHome={resetFilters}
        onOpenOrders={() => setOrdersOpen(true)}
        onOpenAdmin={() => setAdminOpen(true)}
      />
      <CartAnnouncement />

      <main
        id="catalogo"
        className="mx-auto w-full max-w-[1440px] px-4 pb-12 pt-7 md:px-6 md:pt-9 lg:px-8"
      >
        <section aria-labelledby="catalog-title">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
            <div className="min-w-0">
              <div className="mb-2 h-1 w-10 rounded-full bg-price" />
              <h1
                id="catalog-title"
                className="truncate font-display text-3xl font-extrabold tracking-[-0.045em] text-foreground sm:text-4xl"
              >
                Catálogo
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
                Cosas útiles para tu día, con precios claros en pesos dominicanos.
              </p>
            </div>
            <p
              className="shrink-0 pb-1 text-right text-xs font-semibold text-secondary sm:text-sm"
              role="status"
              aria-live="polite"
            >
              {visibleProducts.length} {visibleProducts.length === 1 ? "producto" : "productos"}
            </p>
          </div>

          <div
            className="mt-6 flex flex-wrap gap-2"
            role="group"
            aria-label="Filtrar por categoría"
          >
            {["Todos", ...availableCategories].map((item) => {
              const isActive = activeCategory === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  aria-pressed={isActive}
                  className={`min-h-10 rounded-full border px-4 text-sm font-bold capitalize transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                    isActive
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-input bg-card text-foreground hover:border-secondary/60 hover:text-secondary"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>

          {isLoading ? (
            <div className="mt-8 flex min-h-80 flex-col items-center justify-center gap-3 text-sm text-muted-foreground">
              <Loader2 className="h-7 w-7 animate-spin text-primary" aria-hidden="true" />
              Cargando productos…
            </div>
          ) : errorMessage ? (
            <div className="mt-6 flex min-h-80 flex-col items-center justify-center rounded-3xl border border-dashed border-destructive/40 bg-card px-6 py-12 text-center">
              <div className="grid h-16 w-16 place-items-center rounded-2xl bg-destructive/15 text-destructive">
                <AlertTriangle className="h-8 w-8" aria-hidden="true" />
              </div>
              <h2 className="mt-5 font-display text-2xl font-extrabold">
                No pudimos cargar el catálogo
              </h2>
              <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                {errorMessage}
              </p>
              <button
                type="button"
                onClick={onRetry}
                className="mt-6 flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-extrabold text-primary-foreground transition hover:bg-primary/90"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Reintentar
              </button>
            </div>
          ) : visibleProducts.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {visibleProducts.map((product) => (
                <ProductCard key={product.id} product={product} onDetails={setSelectedProduct} />
              ))}
            </div>
          ) : (
            <div className="mt-6 flex min-h-80 flex-col items-center justify-center rounded-3xl border border-dashed border-input bg-card px-6 py-12 text-center">
              <div className="grid h-16 w-16 place-items-center rounded-2xl bg-secondary/12 text-secondary">
                <SearchX className="h-8 w-8" aria-hidden="true" />
              </div>
              <h2 className="mt-5 font-display text-2xl font-extrabold">No encontramos eso</h2>
              <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                Prueba con otra palabra o vuelve a ver todo el catálogo.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-extrabold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Restablecer filtros
              </button>
            </div>
          )}
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-2 px-4 py-6 text-xs leading-5 text-muted-foreground sm:flex-row sm:items-center sm:justify-between md:px-6 lg:px-8">
          <p>
            <span className="font-extrabold text-foreground">Tato Market</span> · Tienda en línea
          </p>
          <p>Precios en DOP</p>
        </div>
      </footer>

      <ProductDialog product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      <CartDrawer onOrderCreated={() => setOrdersOpen(true)} />
      <AuthDialog />
      <OrdersDialog open={isOrdersOpen} onOpenChange={setOrdersOpen} />
      <AdminDialog open={isAdminOpen} onOpenChange={setAdminOpen} products={catalog} />
    </div>
  );
}
