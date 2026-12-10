export const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/$/, "");
export class ApiError extends Error {
  constructor(message, status, details = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}
export function resolveImageUrl(imagePath) {
  if (!imagePath) return "";
  if (/^(https?:)?\/\//i.test(imagePath) || imagePath.startsWith("data:")) {
    return imagePath;
  }
  const normalized = imagePath.replace(/^\.?\//, "");
  return `${API_BASE_URL}/${normalized}`;
}
export function decodeJwtRole(token) {
  try {
    const segment = token.split(".")[1];
    if (!segment) return "cliente";
    const base64 = segment.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64));
    return payload.rol === "admin" ? "admin" : "cliente";
  } catch {
    return "cliente";
  }
}
export function mapBackendProduct(item) {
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
async function apiFetch(path, options = {}) {
  const { token, headers, body, ...rest } = options;
  const finalHeaders = new Headers(headers);

  if (token) {
    finalHeaders.set("Authorization", `Bearer ${token}`);
  }

  if (body && !(body instanceof FormData) && !finalHeaders.has("Content-Type")) {
    finalHeaders.set("Content-Type", "application/json");
  }
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers: finalHeaders,
      body: body ?? null,
    });
  } catch {
    throw new ApiError(
      "No se pudo conectar con el servidor. Verifica que el backend esté en ejecución y revisa la configuración de conexión.",
      0,
    );
  }
  const data = await response.json().catch(() => null);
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
  return data;
}

export const authApi = {
  login(credentials) {
    return apiFetch("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
  },
  register(payload) {
    return apiFetch("/auth/registro", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
};
function buildProductFormData(payload) {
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
  async list(params) {
    const searchParams = new URLSearchParams();
    if (params?.buscar) searchParams.set("buscar", params.buscar);
    if (params?.categoria) searchParams.set("categoria", params.categoria);
    const queryString = searchParams.toString();
    const raw = await apiFetch(`/productos${queryString ? `?${queryString}` : ""}`);
    return raw.map(mapBackendProduct);
  },
  async getById(id) {
    const raw = await apiFetch(`/productos/${encodeURIComponent(id)}`);
    return mapBackendProduct(raw);
  },
  async create(payload, token) {
    const raw = await apiFetch("/productos", {
      method: "POST",
      token,
      body: buildProductFormData(payload),
    });
    return mapBackendProduct(raw);
  },
  async update(id, payload, token) {
    const raw = await apiFetch(`/productos/${encodeURIComponent(id)}`, {
      method: "PUT",
      token,
      body: buildProductFormData(payload),
    });
    return mapBackendProduct(raw);
  },
  remove(id, token) {
    return apiFetch(`/productos/${encodeURIComponent(id)}`, {
      method: "DELETE",
      token,
    });
  },
};

export const ordersApi = {
  create(items, token) {
    return apiFetch("/pedidos", {
      method: "POST",
      token,
      body: JSON.stringify({ items }),
    });
  },
  getMyOrders(token) {
    return apiFetch("/pedidos/mis-pedidos", {
      method: "GET",
      token,
    });
  },
  getAll(token) {
    return apiFetch("/pedidos", {
      method: "GET",
      token,
    });
  },
  updateStatus(id, estado, token) {
    return apiFetch(`/pedidos/${encodeURIComponent(id)}/estado`, {
      method: "PUT",
      token,
      body: JSON.stringify({ estado }),
    });
  },
};
