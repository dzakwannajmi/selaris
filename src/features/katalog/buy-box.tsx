"use client";

import { AddCartIcon } from "@/components/icons";
import { button } from "@/components/ui/button";
import { FavoriteButton } from "@/features/favorit/favorite-button";
import { AddResult, useAddToCart } from "@/features/keranjang/add-buttons";
import { QuantityStepper } from "./quantity-stepper";
import { SizePicker } from "./size-picker";
import type { CatalogProduct } from "./types";
import { useSelection } from "./use-selection";

export function BuyBox({ product }: { product: Pick<CatalogProduct, "id" | "name" | "price" | "stock" | "sizes"> }) {
  // M is preselected when it is available.
  const { size, chooseSize, quantity, setQuantity, stock } = useSelection(product, "M");
  const { add, pending, error, added, clear } = useAddToCart();
  const soldOut = product.stock === 0;
  const choice = { productId: product.id, size, quantity };

  return (
    <div className="mt-6">
      {product.sizes.length > 0 && (
        <SizePicker sizes={product.sizes} value={size} onChange={(label) => { chooseSize(label); clear(); }} />
      )}
      <QuantityStepper quantity={quantity} stock={stock} onChange={(next) => { setQuantity(next); clear(); }} />

      <div className="mt-5 mb-2 grid grid-cols-[1fr_auto] gap-3 sm:flex">
        {soldOut ? (
          <button type="button" disabled className={`${button.primary} sm:flex-1`}>Stok habis</button>
        ) : (
          <>
            <button type="button" disabled={pending} onClick={() => add(choice)} className={`${button.primary} col-span-2 sm:flex-1`}>
              <AddCartIcon /> {pending ? "Memasukkan..." : "Masukkan keranjang"}
            </button>
            <button type="button" disabled={pending} onClick={() => add(choice, true)} className={button.secondary}>Beli sekarang</button>
          </>
        )}
        <FavoriteButton id={product.id} name={product.name} className="size-12 shrink-0 rounded-full border border-garis hover:bg-pil" />
      </div>
      <AddResult error={error} added={added} />
    </div>
  );
}
