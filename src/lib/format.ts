const thousands = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

/* The sign and the space are written here: Safari's currency style leaves the space out, and a
   server and a browser that print a price differently make React report a mismatch. */
export function formatRupiah(value: number): string {
  return `Rp\u00a0${thousands.format(value)}`;
}

export function formatRating(value: number): string {
  return value.toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

/* Central Indonesian time, where the shops are, whatever the clock of the server. */
const dateTime = new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Makassar" });

export function formatDateTime(value: string): string {
  return `${dateTime.format(new Date(value))} WITA`;
}

const date = new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: "Asia/Makassar" });

export function formatDate(value: string): string {
  return date.format(new Date(value));
}
