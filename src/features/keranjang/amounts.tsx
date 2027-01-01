import { formatRupiah } from "@/lib/format";
import type { Cart } from "./queries";

const row = "flex justify-between gap-4";

/** Subtotal, shipping for each store, and total of the ticked rows. Shown in the cart and at checkout. */
export function Amounts({ cart }: { cart: Cart }) {
  return (
    <dl>
      <div className={`${row} font-semibold`}><dt>Subtotal ({cart.chosenPieces} barang)</dt><dd>{formatRupiah(cart.itemsTotal)}</dd></div>
      {cart.chosen.length > 0 && (
        <div className="mt-4 grid gap-1.5 border-t border-garis-halus pt-4">
          <dt className="font-medium">Pengiriman</dt>
          {cart.chosen.map((store) => (
            <dd key={store.id} className={`${row} text-abu`}><span>Dari {store.name}</span><span className="shrink-0">{formatRupiah(store.shippingFee)}</span></dd>
          ))}
        </div>
      )}
      <div className={`${row} mt-4 border-t border-garis-halus pt-4 text-lg font-semibold`}><dt>Total</dt><dd>{formatRupiah(cart.total)}</dd></div>
    </dl>
  );
}
