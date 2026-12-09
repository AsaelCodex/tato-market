import {
  ChevronDown,
  LogIn,
  LogOut,
  Package,
  Search,
  ShieldCheck,
  ShoppingBag,
  X,
} from "lucide-react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { toast } from "sonner";

import { useAuth } from "@/context/auth-context";
import { useCart } from "@/context/cart-context";

interface MarketplaceHeaderProps {
  query: string;
  onQueryChange: (query: string) => void;
  onHome: () => void;
  onOpenOrders: () => void;
  onOpenAdmin: () => void;
}

export function MarketplaceHeader({
  query,
  onQueryChange,
  onHome,
  onOpenOrders,
  onOpenAdmin,
}: MarketplaceHeaderProps) {
  const { count, setCartOpen } = useCart();
  const { user, isAuthenticated, isAdmin, setAuthModalOpen, logout } = useAuth();

  const initial = user?.nombre.trim().charAt(0).toUpperCase() || "U";

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-xl">
      <div className="mx-auto grid w-full max-w-[1440px] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-3 px-4 py-3 md:grid-cols-[minmax(190px,1fr)_minmax(280px,560px)_minmax(190px,1fr)] md:px-6 lg:px-8">
        <a
          href="/"
          onClick={(event) => {
            event.preventDefault();
            onHome();
          }}
          className="flex min-w-0 items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
          aria-label="Tato Market, ir al catálogo"
        >
          <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full border border-border/60 bg-panel shadow-brand">
            <img src="/favicon.ico" alt="" className="h-full w-full rounded-full object-cover" />
          </span>
          <span className="min-w-0 leading-none">
            <span className="block truncate text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-foreground/75">
              Tato
            </span>
            <span className="mt-1 block truncate font-display text-lg font-extrabold tracking-[0.12em] text-primary">
              MARKET
            </span>
          </span>
        </a>

        <form
          role="search"
          className="col-span-2 row-start-2 md:col-span-1 md:col-start-2 md:row-start-1"
          onSubmit={(event) => event.preventDefault()}
        >
          <label htmlFor="product-search" className="sr-only">
            Buscar productos
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              id="product-search"
              type="search"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="Buscar mouse, teclado, audífonos…"
              autoComplete="off"
              className="h-11 w-full rounded-full border border-input bg-panel py-2 pl-10 pr-10 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-ring/35 [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => onQueryChange("")}
                className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition hover:bg-secondary/15 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="Limpiar búsqueda"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </form>

        <div className="col-start-2 row-start-1 flex items-center justify-end gap-1.5 md:col-start-3">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full border border-input bg-panel text-foreground transition hover:border-primary/60 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            aria-label={`Abrir carrito, ${count} ${count === 1 ? "producto" : "productos"}`}
          >
            <ShoppingBag className="h-5 w-5" aria-hidden="true" />
            {count > 0 && (
              <span className="absolute -right-1 -top-1 grid min-h-5 min-w-5 place-items-center rounded-full bg-price px-1 text-[0.6875rem] font-extrabold text-background">
                {count > 99 ? "99+" : count}
              </span>
            )}
          </button>

          {isAuthenticated && user ? (
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button
                  type="button"
                  className="flex h-11 shrink-0 items-center gap-2 rounded-full border border-input bg-panel pl-1.5 pr-2.5 text-foreground transition hover:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  aria-label="Abrir menú de cuenta"
                >
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-secondary text-xs font-extrabold text-secondary-foreground">
                    {initial}
                  </span>
                  <ChevronDown
                    className="hidden h-4 w-4 text-muted-foreground sm:block"
                    aria-hidden="true"
                  />
                </button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  align="end"
                  sideOffset={10}
                  className="z-50 w-64 rounded-2xl border border-border bg-popover p-2 text-popover-foreground shadow-2xl data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95"
                >
                  <div className="px-3 py-3">
                    <p className="truncate font-display text-sm font-bold">{user.nombre}</p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">{user.email}</p>
                    <span className="mt-2 inline-block rounded-full bg-secondary/15 px-2.5 py-0.5 text-[0.6875rem] font-bold uppercase tracking-wider text-secondary">
                      {user.rol}
                    </span>
                  </div>
                  <DropdownMenu.Separator className="my-1 h-px bg-border" />
                  <DropdownMenu.Item
                    onSelect={onOpenOrders}
                    className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm outline-none transition focus:bg-secondary/15 focus:text-secondary"
                  >
                    <Package className="h-4 w-4" aria-hidden="true" />
                    Mis pedidos
                  </DropdownMenu.Item>
                  {isAdmin && (
                    <DropdownMenu.Item
                      onSelect={onOpenAdmin}
                      className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm outline-none transition focus:bg-secondary/15 focus:text-secondary"
                    >
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      Panel de administración
                    </DropdownMenu.Item>
                  )}
                  <DropdownMenu.Separator className="my-1 h-px bg-border" />
                  <DropdownMenu.Item
                    onSelect={() => {
                      logout();
                      toast.info("Sesión cerrada");
                    }}
                    className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-destructive outline-none transition focus:bg-destructive/10"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Cerrar sesión
                  </DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="flex h-11 shrink-0 items-center gap-2 rounded-full border border-input bg-panel px-4 text-sm font-bold text-foreground transition hover:border-primary/60 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Iniciar sesión</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
