import { useState, type FormEvent } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Package, Pencil, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/context/auth-context";
import type { Product } from "@/data/products";
import { ApiError, ordersApi, productsApi, type OrderStatus } from "@/lib/api";
import { formatPrice } from "@/lib/marketplace";

interface AdminDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  products: Product[];
}

const ORDER_STATUSES: OrderStatus[] = ["pendiente", "enviado", "entregado"];

export function AdminDialog({ open, onOpenChange, products }: AdminDialogProps) {
  const { token, isAdmin } = useAuth();
  const queryClient = useQueryClient();

  const [tab, setTab] = useState<"productos" | "pedidos">("productos");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [precio, setPrecio] = useState("");
  const [categoria, setCategoria] = useState("");
  const [stock, setStock] = useState("");
  const [imagen, setImagen] = useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);

  const resetProductForm = () => {
    setEditingId(null);
    setNombre("");
    setDescripcion("");
    setPrecio("");
    setCategoria("");
    setStock("");
    setImagen(null);
    setFileInputKey((key) => key + 1);
  };

  const startEditing = (product: Product) => {
    setEditingId(product.id);
    setNombre(product.name);
    setDescripcion(product.description);
    setPrecio(String(product.price));
    setCategoria(product.category);
    setStock(String(product.stock ?? 0));
    setImagen(null);
    setFileInputKey((key) => key + 1);
  };

  const allOrdersQuery = useQuery({
    queryKey: ["admin-pedidos", token],
    queryFn: () => ordersApi.getAll(token!),
    enabled: open && isAdmin && tab === "pedidos" && Boolean(token),
  });

  const saveProductMutation = useMutation({
    mutationFn: async () => {
      if (!token) throw new Error("Sesión expirada");
      const payload = {
        nombre: nombre.trim(),
        descripcion: descripcion.trim(),
        precio: Number(precio),
        categoria: categoria.trim(),
        stock: Number(stock),
        imagen,
      };
      if (editingId) {
        return productsApi.update(editingId, payload, token);
      }
      return productsApi.create(payload, token);
    },
    onSuccess: () => {
      toast.success(editingId ? "Producto actualizado" : "Producto creado");
      resetProductForm();
      void queryClient.invalidateQueries({ queryKey: ["productos"] });
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : "No se pudo guardar el producto");
    },
  });

  const deleteProductMutation = useMutation({
    mutationFn: (id: string) => productsApi.remove(id, token!),
    onSuccess: () => {
      toast.success("Producto eliminado");
      void queryClient.invalidateQueries({ queryKey: ["productos"] });
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : "No se pudo eliminar el producto");
    },
  });

  const updateOrderStatusMutation = useMutation({
    mutationFn: ({ id, estado }: { id: string; estado: OrderStatus }) =>
      ordersApi.updateStatus(id, estado, token!),
    onSuccess: () => {
      toast.success("Estado del pedido actualizado");
      void queryClient.invalidateQueries({ queryKey: ["admin-pedidos"] });
      void queryClient.invalidateQueries({ queryKey: ["mis-pedidos"] });
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : "No se pudo actualizar el estado");
    },
  });

  const handleSubmitProduct = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingId && !imagen) {
      toast.error("Debes seleccionar una imagen para crear el producto");
      return;
    }
    saveProductMutation.mutate();
  };

  if (!isAdmin) return null;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 flex max-h-[90dvh] w-[calc(100%-2rem)] max-w-4xl -translate-x-1/2 -translate-y-1/2 flex-col rounded-3xl border border-border bg-popover p-6 shadow-2xl focus:outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95">
          <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
            <div>
              <Dialog.Title className="font-display text-2xl font-extrabold">
                Panel de administración
              </Dialog.Title>
              <Dialog.Description className="mt-1 text-xs text-muted-foreground">
                Gestiona productos del catálogo y actualiza el estado de los pedidos.
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted-foreground transition hover:bg-secondary/15 hover:text-foreground"
                aria-label="Cerrar panel"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>

          <div className="mt-4 flex gap-2 rounded-2xl bg-background/50 p-1">
            <button
              type="button"
              onClick={() => setTab("productos")}
              className={`flex h-10 flex-1 items-center justify-center gap-2 rounded-xl text-sm font-bold transition ${
                tab === "productos"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              Productos ({products.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("pedidos")}
              className={`flex h-10 flex-1 items-center justify-center gap-2 rounded-xl text-sm font-bold transition ${
                tab === "pedidos"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Package className="h-4 w-4" aria-hidden="true" />
              Pedidos
            </button>
          </div>

          <div className="mt-4 flex-1 overflow-y-auto pr-1">
            {tab === "productos" ? (
              <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
                <form
                  onSubmit={handleSubmitProduct}
                  className="space-y-3 rounded-2xl border border-border bg-background/45 p-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-bold">
                      {editingId ? "Editar producto" : "Nuevo producto"}
                    </h3>
                    {editingId && (
                      <button
                        type="button"
                        onClick={resetProductForm}
                        className="text-xs font-semibold text-secondary hover:underline"
                      >
                        Cancelar edición
                      </button>
                    )}
                  </div>

                  <div>
                    <label htmlFor="prod-nombre" className="block text-xs font-bold">
                      Nombre
                    </label>
                    <input
                      id="prod-nombre"
                      type="text"
                      required
                      value={nombre}
                      onChange={(event) => setNombre(event.target.value)}
                      className="mt-1 h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary"
                    />
                  </div>

                  <div>
                    <label htmlFor="prod-descripcion" className="block text-xs font-bold">
                      Descripción
                    </label>
                    <textarea
                      id="prod-descripcion"
                      required
                      rows={2}
                      value={descripcion}
                      onChange={(event) => setDescripcion(event.target.value)}
                      className="mt-1 w-full rounded-xl border border-input bg-background p-3 text-sm outline-none focus:border-primary"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="prod-precio" className="block text-xs font-bold">
                        Precio (DOP)
                      </label>
                      <input
                        id="prod-precio"
                        type="number"
                        required
                        min={1}
                        step="any"
                        value={precio}
                        onChange={(event) => setPrecio(event.target.value)}
                        className="mt-1 h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary"
                      />
                    </div>
                    <div>
                      <label htmlFor="prod-stock" className="block text-xs font-bold">
                        Stock
                      </label>
                      <input
                        id="prod-stock"
                        type="number"
                        required
                        min={0}
                        step={1}
                        value={stock}
                        onChange={(event) => setStock(event.target.value)}
                        className="mt-1 h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="prod-categoria" className="block text-xs font-bold">
                      Categoría
                    </label>
                    <input
                      id="prod-categoria"
                      type="text"
                      required
                      placeholder="Ej: accesorios, audio, almacenamiento"
                      value={categoria}
                      onChange={(event) => setCategoria(event.target.value)}
                      className="mt-1 h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary"
                    />
                  </div>

                  <div>
                    <label htmlFor="prod-imagen" className="block text-xs font-bold">
                      Imagen {editingId ? "(opcional al editar)" : "(obligatoria)"}
                    </label>
                    <input
                      key={fileInputKey}
                      id="prod-imagen"
                      type="file"
                      accept="image/*"
                      required={!editingId}
                      onChange={(event) => setImagen(event.target.files?.[0] ?? null)}
                      className="mt-1 block w-full text-xs text-muted-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-primary/15 file:px-3 file:py-2 file:text-xs file:font-bold file:text-primary"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={saveProductMutation.isPending}
                    className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-extrabold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60"
                  >
                    {saveProductMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    )}
                    {editingId ? "Guardar cambios" : "Crear producto"}
                  </button>
                </form>

                <ul className="space-y-2.5">
                  {products.map((product) => (
                    <li
                      key={product.id}
                      className="flex items-center gap-3 rounded-2xl border border-border bg-background/45 p-3"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-12 w-12 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold">{product.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatPrice(product.price)} · Stock: {product.stock ?? 0} ·{" "}
                          {product.category}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => startEditing(product)}
                        className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-input text-muted-foreground transition hover:text-foreground"
                        aria-label={`Editar ${product.name}`}
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={deleteProductMutation.isPending}
                        onClick={() => deleteProductMutation.mutate(product.id)}
                        className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-input text-muted-foreground transition hover:border-destructive/50 hover:text-destructive"
                        aria-label={`Eliminar ${product.name}`}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : allOrdersQuery.isLoading ? (
              <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                Cargando pedidos…
              </div>
            ) : allOrdersQuery.isError ? (
              <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
                {allOrdersQuery.error.message}
              </div>
            ) : !allOrdersQuery.data || allOrdersQuery.data.length === 0 ? (
              <p className="py-12 text-center text-sm text-muted-foreground">
                No hay pedidos registrados todavía.
              </p>
            ) : (
              <ul className="space-y-3">
                {allOrdersQuery.data.map((order) => {
                  const clientInfo =
                    typeof order.usuario === "object" && order.usuario !== null
                      ? `${order.usuario.nombre} (${order.usuario.email})`
                      : order.usuario;
                  return (
                    <li
                      key={order._id}
                      className="rounded-2xl border border-border bg-background/45 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-bold">
                            Pedido #{order._id.slice(-8).toUpperCase()}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {clientInfo} · {new Date(order.fecha).toLocaleString("es-DO")}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <label htmlFor={`estado-${order._id}`} className="sr-only">
                            Estado del pedido
                          </label>
                          <select
                            id={`estado-${order._id}`}
                            value={order.estado}
                            disabled={updateOrderStatusMutation.isPending}
                            onChange={(event) =>
                              updateOrderStatusMutation.mutate({
                                id: order._id,
                                estado: event.target.value as OrderStatus,
                              })
                            }
                            className="h-9 rounded-xl border border-input bg-background px-3 text-xs font-bold capitalize outline-none focus:border-primary"
                          >
                            {ORDER_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <ul className="mt-3 space-y-1 border-t border-border pt-2.5 text-xs">
                        {order.items.map((item) => (
                          <li
                            key={`${order._id}-${item.producto}`}
                            className="flex justify-between gap-2"
                          >
                            <span>
                              {item.cantidad}× {item.nombre}
                            </span>
                            <span className="font-semibold">
                              {formatPrice(item.precio * item.cantidad)}
                            </span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-2.5 flex justify-between border-t border-border pt-2.5 text-sm font-extrabold">
                        <span>Total</span>
                        <span className="text-price">{formatPrice(order.total)}</span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
