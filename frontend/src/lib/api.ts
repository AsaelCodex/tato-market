import type { Product } from "@/data/products";

export const API_BASE_URL = ((import.meta.env["VITE_API_URL"] as string | undefined) ?? "").replace(
  /\/$/,
  "",
);

export type UserRole = "cliente" | "admin";

export interface AuthUser {
  id: string;
  nombre: string;
  email: string;
  rol: UserRole;
}

export interface LoginResponse {
  mensaje: string;
  usuario: {
    id: string;
    nombre: string;
    email: string;
  };
  token: string;
}

export interface RegisterResponse {
  mensaje: string;
  usuario: {
    _id: string;
    nombre: string;
    email: string;
    rol: UserRole;
  };
}

export interface BackendProduct {
  _id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  categoria: string;
  stock: number;
  imagen: string;
  fechaCreacion?: string;
}

export type OrderStatus = "pendiente" | "enviado" | "entregado";

export interface OrderItem {
  producto: string;
  nombre: string;
  precio: number;
  cantidad: number;
}

export interface BackendOrder {
  _id: string;
  usuario: string | { _id: string; nombre: string; email: string };
  items: OrderItem[];
  total: number;
  estado: OrderStatus;
  fecha: string;
}

export class ApiError extends Error {
  status: number;
  details: string[];

  constructor(message: string, status: number, details: string[] = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export function resolveImageUrl(imagePath: string): string {
  if (!imagePath) return "";
  if (/^(https?:)?\/\//i.test(imagePath) || imagePath.startsWith("data:")) {
    return imagePath;
  }
  const normalized = imagePath.replace(/^\.?\//, "");
  return `${API_BASE_URL}/${normalized}`;
}

export function decodeJwtRole(token: string): UserRole {
  try {
    const segment = token.split(".")[1];
    if (!segment) return "cliente";
    const base64 = segment.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64)) as { rol?: unknown };
    return payload.rol === "admin" ? "admin" : "cliente";
  } catch {
    return "cliente";
  }
}

export function mapBackendProduct(item: BackendProduct): Product {
  return {
    id: item._id,
    name: item.nombre,
    category: item.categoria,
    price: item.precio,
    stock: item.stock,
    image: resolveImageUrl(item.imagen),
    shortDescription: item.descripcion,
    description: item.descripcion,
    features: [],
  };
}

async function apiFetch<T>(
  path: string,
  options: RequestInit & { token?: string | null } = {},
): Promise<T> {
  const { token, headers, body, ...rest } = options;
  const finalHeaders = new Headers(headers);

  if (token) {
    finalHeaders.set("Authorization", `Bearer ${token}`);
  }

  if (body && !(body instanceof FormData) && !finalHeaders.has("Content-Type")) {
    finalHeaders.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers: finalHeaders,
      body: body ?? null,
    });
  } catch {
    throw new ApiError(
      "No se pudo conectar con el servidor. Verifica que el backend esté corriendo en http://localhost:3000.",
      0,
    );
  }

  const data = (await response.json().catch(() => null)) as {
    mensaje?: string;
    errores?: string | string[];
    error?: string;
  } | null;

  if (!response.ok) {
    const details = Array.isArray(data?.errores)
      ? data.errores
      : typeof data?.errores === "string"
        ? [data.errores]
        : [];
    const message =
      data?.mensaje ?? data?.error ?? `Error en la petición (HTTP ${response.status})`;
    throw new ApiError(message, response.status, details);
  }

  return data as T;
}

export const authApi = {
  login(credentials: { email: string; password: string }) {
    return apiFetch<LoginResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
  },
  register(payload: { nombre: string; email: string; password: string }) {
    return apiFetch<RegisterResponse>("/auth/registro", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
};

export interface ProductMutationPayload {
  nombre: string;
  descripcion: string;
  precio: number;
  categoria: string;
  stock: number;
  imagen?: File | null;
}

function buildProductFormData(payload: ProductMutationPayload): FormData {
  const formData = new FormData();
  formData.append("nombre", payload.nombre);
  formData.append("descripcion", payload.descripcion);
  formData.append("precio", String(payload.precio));
  formData.append("categoria", payload.categoria);
  formData.append("stock", String(payload.stock));
  if (payload.imagen) {
    formData.append("imagen", payload.imagen);
  }
  return formData;
}

export const productsApi = {
  async list(params?: { buscar?: string; categoria?: string }): Promise<Product[]> {
    const searchParams = new URLSearchParams();
    if (params?.buscar) searchParams.set("buscar", params.buscar);
    if (params?.categoria) searchParams.set("categoria", params.categoria);
    const queryString = searchParams.toString();
    const raw = await apiFetch<BackendProduct[]>(
      `/productos${queryString ? `?${queryString}` : ""}`,
    );
    return raw.map(mapBackendProduct);
  },
  async getById(id: string): Promise<Product> {
    const raw = await apiFetch<BackendProduct>(`/productos/${encodeURIComponent(id)}`);
    return mapBackendProduct(raw);
  },
  async create(payload: ProductMutationPayload, token: string): Promise<Product> {
    const raw = await apiFetch<BackendProduct>("/productos", {
      method: "POST",
      token,
      body: buildProductFormData(payload),
    });
    return mapBackendProduct(raw);
  },
  async update(id: string, payload: ProductMutationPayload, token: string): Promise<Product> {
    const raw = await apiFetch<BackendProduct>(`/productos/${encodeURIComponent(id)}`, {
      method: "PUT",
      token,
      body: buildProductFormData(payload),
    });
    return mapBackendProduct(raw);
  },
  remove(id: string, token: string) {
    return apiFetch<{ mensaje: string }>(`/productos/${encodeURIComponent(id)}`, {
      method: "DELETE",
      token,
    });
  },
};

export const ordersApi = {
  create(items: Array<{ producto: string; cantidad: number }>, token: string) {
    return apiFetch<BackendOrder>("/pedidos", {
      method: "POST",
      token,
      body: JSON.stringify({ items }),
    });
  },
  getMyOrders(token: string) {
    return apiFetch<BackendOrder[]>("/pedidos/mis-pedidos", {
      method: "GET",
      token,
    });
  },
  getAll(token: string) {
    return apiFetch<BackendOrder[]>("/pedidos", {
      method: "GET",
      token,
    });
  },
  updateStatus(id: string, estado: OrderStatus, token: string) {
    return apiFetch<BackendOrder>(`/pedidos/${encodeURIComponent(id)}/estado`, {
      method: "PUT",
      token,
      body: JSON.stringify({ estado }),
    });
  },
};
