"use client";

import { useEffect, useRef, useState } from "react";
import { AddCartIcon } from "@/components/icons";
import { ProductThumb } from "@/components/product-thumb";
import { button } from "@/components/ui/button";
import { FadeDialog } from "@/components/ui/fade-dialog";
import { AddResult, useAddToCart } from "@/features/keranjang/add-buttons";
import { formatRupiah } from "@/lib/format";
import { SizePicker } from "./size-picker";
import type { CatalogProduct } from "./types";
import { useSelection } from "./use-selection";

/* Full width under the text on narrow cards, beside the price on wide ones. */
const place = "mt-3 w-full px-4! text-sm @min-[13rem]:absolute @min-[13rem]:right-0 @min-[13rem]:bottom-0 @min-[13rem]:min-h-11 @min-[13rem]:w-auto";

type OrderProduct = Pick<
  CatalogProduct,
  "id" | "name" | "price" | "stock" | "sizes" | "storeName" | "categorySlug" | "photos"
>;

/**
 * "Pesan" on a product card. It always orders one piece; other quantities are chosen on the product
 * page. The dialog is only built once somebody asks for it.
 */
export function OrderButton({ product }: { product: OrderProduct }) {
  const [asked, setAsked] = useState(0);

  if (product.stock === 0) {
    return <button type="button" disabled className={`${button.secondary} border-transparent! ${place}`}>Stok habis</button>;
  }
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setAsked(asked + 1)}
        className={`${button.secondary} ${place}`}
      >
        Pesan<span className="sr-only">: {product.name}</span>
      </button>
      {asked > 0 && <OrderDialog product={product} asked={asked} />}
    </>
  );
}

function OrderDialog({ product, asked }: { product: OrderProduct; asked: number }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { size, chooseSize, needsSize } = useSelection(product);
  const sized = product.sizes.length > 0;
  const { add, pending, error, added, clear } = useAddToCart();

  useEffect(() => {
    dialog.current?.showModal();
  }, [asked]);

  return (
    <FadeDialog
      ref={dialog}
      wide={sized}
      title={sized ? "Pilih ukuran" : "Tambah ke keranjang"}
      footer={
        <div className="flex flex-wrap items-center justify-end gap-x-5 gap-y-2">
          {needsSize && <p className="font-medium">Pilih ukuran dulu</p>}
          <AddResult error={error} added={added} />
          <button
            type="button"
            disabled={needsSize || pending}
            onClick={() => add({ productId: product.id, size, quantity: 1 })}
            className={button.primary}
          >
            <AddCartIcon /> {pending ? "Memasukkan..." : "Masukkan keranjang"}
          </button>
        </div>
      }
    >
      <div className={`grid gap-6 p-6 ${sized ? "sm:grid-cols-2" : ""}`}>
        <div className="flex gap-4">
          <ProductThumb name={product.name} category={product.categorySlug} photo={product.photos.at(0)?.url ?? null} className="size-24" />
          <div className="min-w-0">
            <p className="font-medium">{product.storeName}</p>
            <p>{product.name}</p>
            <p className="mt-2 text-lg font-semibold text-ulin">{formatRupiah(product.price)}</p>
          </div>
        </div>
        {sized && <SizePicker sizes={product.sizes} value={size} onChange={(label) => { chooseSize(label); clear(); }} />}
      </div>
    </FadeDialog>
  );
}
