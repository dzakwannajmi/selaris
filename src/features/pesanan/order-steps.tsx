import { CheckCircleIcon } from "@/components/icons";
import type { OrderStatus } from "./status";

const STEPS = ["Dibayar", "Diproses", "Dikirim", "Selesai"];

/** How many steps are behind the order. */
const DONE: Record<OrderStatus, number> = {
  menunggu_pembayaran: 0, menunggu_konfirmasi: 1, diproses: 2, dikirim: 3, selesai: 4, dibatalkan: 0,
};

/** The line between steps is a seam: solid where the order has been, dashed where it still has to go. */
export function OrderSteps({ status }: { status: OrderStatus }) {
  if (status === "dibatalkan") return null;
  const done = DONE[status];
  return (
    <ol aria-label="Perjalanan pesanan" className="grid grid-cols-4">
      {STEPS.map((step, index) => (
        <li key={step} className="relative text-center">
          {index > 0 && (
            <span
              aria-hidden="true"
              className={`absolute top-3.5 right-1/2 left-[-50%] mx-5 border-t-2 ${index < done ? "border-ulin" : "border-dashed border-garis"}`}
            />
          )}
          <span aria-hidden="true" className="relative mx-auto grid size-7 place-items-center">
            {index < done ? <CheckCircleIcon className="size-7" /> : <span className="size-4 rounded-full border-2 border-garis" />}
          </span>
          <span className={`mt-1 block text-sm sm:text-base ${index < done ? "font-medium" : "text-abu"}`}>{step}</span>
          <span className="sr-only">{index < done ? ", sudah" : ", belum"}</span>
        </li>
      ))}
    </ol>
  );
}
