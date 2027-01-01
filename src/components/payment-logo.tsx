/* eslint-disable @next/next/no-img-element -- small static logos need no optimisation */

/** Decorative: the name of the channel is always given beside it, on screen or for screen readers. */
export function PaymentLogo({ id, framed = true }: { id: string; framed?: boolean }) {
  const image = <img src={`/pembayaran/${id}.svg`} alt="" className={`w-full object-contain ${framed ? "h-5" : "h-6"}`} />;
  if (!framed) return image;
  return <span className="grid h-10 w-16 shrink-0 place-items-center rounded-md border border-garis-halus bg-kapas px-2">{image}</span>;
}
