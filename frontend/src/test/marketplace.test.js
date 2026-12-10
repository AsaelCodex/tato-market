import { describe, expect, it } from "vitest";

import { products } from "@/data/products";
import {
  cartReducer,
  filterProducts,
  formatPrice,
  getCartSubtotal,
  sanitizeCart,
} from "@/lib/marketplace";

describe("Tato Market", () => {
  it("mantiene el mouse inalámbrico a RD$850 y lo formatea en es-DO", () => {
    const mouse = products.find((product) => product.id === "mouse-inalambrico");
    expect(mouse?.price).toBe(850);
    expect(formatPrice(mouse?.price ?? 0)).toBe("RD$850");
  });

  it("combina búsqueda sin acentos y categoría", () => {
    const tecnologia = filterProducts(products, "mouse inalambrico", "Tecnología");
    const hogar = filterProducts(products, "mouse inalambrico", "Hogar");
    expect(tecnologia.map((product) => product.id)).toEqual(["mouse-inalambrico"]);
    expect(hogar).toEqual([]);
  });

  it("muestra hasta dos decimales en el precio y en el subtotal del carrito", () => {
    const catalog = [{ id: "oferta", price: 44.55 }, { id: "otro", price: 850 }];
    expect(formatPrice(catalog[0].price)).toBe("RD$44.55");
    expect(formatPrice(getCartSubtotal({ oferta: 1, otro: 1 }, catalog))).toBe("RD$894.55");
    expect(formatPrice(getCartSubtotal({ oferta: 2 }, catalog))).toBe("RD$89.1");
  });

  it("agrega un producto y aumenta su cantidad si ya estaba en el carrito", () => {
    const once = cartReducer({}, { type: "add", productId: "mouse-inalambrico" });
    const twice = cartReducer(once, { type: "add", productId: "mouse-inalambrico" });
    expect(twice).toEqual({ "mouse-inalambrico": 2 });
  });

  it("actualiza cantidades y calcula el subtotal en DOP", () => {
    const items = cartReducer(
      { "mouse-inalambrico": 1 },
      { type: "set-quantity", productId: "mouse-inalambrico", quantity: 3 },
    );
    expect(getCartSubtotal(items)).toBe(2550);
  });

  it("elimina un producto del carrito", () => {
    const items = cartReducer(
      { "mouse-inalambrico": 2, "botella-termica": 1 },
      { type: "remove", productId: "mouse-inalambrico" },
    );
    expect(items).toEqual({ "botella-termica": 1 });
    expect(getCartSubtotal(items)).toBe(1150);
  });

  it("ignora datos ajenos al catálogo al restaurar el carrito local", () => {
    expect(sanitizeCart({ "mouse-inalambrico": 2, "producto-falso": 8 })).toEqual({
      "mouse-inalambrico": 2,
    });
  });
});
