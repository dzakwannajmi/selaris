"use client";

import { useState } from "react";
import type { CatalogProduct } from "./types";

/** Size and quantity a buyer is about to order. Quantity goes back to 1 when the size changes. */
export function useSelection(product: Pick<CatalogProduct, "stock" | "sizes">, preferred?: string) {
  const { sizes } = product;
  const [quantity, setQuantity] = useState(1);
  const [size, setSize] = useState(() => {
    if (preferred === undefined) return "";
    const found = sizes.find((item) => item.label === preferred && item.stock > 0) ?? sizes.find((item) => item.stock > 0);
    return found?.label ?? "";
  });

  return {
    size,
    chooseSize: (label: string) => {
      setSize(label);
      setQuantity(1);
    },
    quantity,
    setQuantity,
    stock: sizes.find((item) => item.label === size)?.stock ?? product.stock,
    /** A product with sizes cannot be ordered until one is picked. */
    needsSize: sizes.length > 0 && size === "",
  };
}
