/** Ways to pay, in the order shown. The ids match the check constraint on orders.payment_channel. */
export const CHANNELS = [
  { id: "bca", name: "BCA", kind: "Virtual account" },
  { id: "bni", name: "BNI", kind: "Virtual account" },
  { id: "bri", name: "BRI", kind: "Virtual account" },
  { id: "mandiri", name: "Mandiri", kind: "Virtual account" },
  { id: "dana", name: "DANA", kind: "Dompet digital" },
  { id: "shopeepay", name: "ShopeePay", kind: "Dompet digital" },
] as const;

export type Channel = (typeof CHANNELS)[number];

/** The two groups buyers choose from first. */
export const CHANNEL_KINDS = [
  { kind: "Virtual account", label: "Transfer bank (virtual account)", help: "Nomor virtual account muncul setelah pesanan dibuat." },
  { kind: "Dompet digital", label: "Dompet digital", help: "Nomor pembayaran muncul setelah pesanan dibuat." },
] as const;

export const CHANNEL_IDS = CHANNELS.map((channel) => channel.id);

export function findChannel(id: string) {
  return CHANNELS.find((channel) => channel.id === id) ?? CHANNELS[0];
}

/**
 * A payment number for the simulation, always the same for one order. It starts with zeros because
 * no bank uses such a number, so nobody can send real money to it by mistake.
 */
export function paymentNumber(orderCode: string): string {
  let value = 0;
  for (const char of orderCode) value = (value * 31 + char.charCodeAt(0)) % 100_000_000;
  return `0000 ${String(value).padStart(8, "0").replace(/(\d{4})(\d{4})/, "$1 $2")}`;
}
