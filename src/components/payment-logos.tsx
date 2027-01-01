import { LogoGrid } from "./logo-grid";

/* Files in public/pembayaran. The logos are trademarks of their owners. */
const METHODS = [
  { file: "bca.svg", name: "BCA" },
  { file: "bni.svg", name: "BNI" },
  { file: "bri.svg", name: "BRI" },
  { file: "mandiri.svg", name: "Mandiri" },
  { file: "dana.svg", name: "DANA" },
  { file: "shopeepay.svg", name: "ShopeePay" },
  { file: "mastercard.svg", name: "Mastercard" },
  { file: "visa.svg", name: "Visa" },
];

export function PaymentLogos() {
  return <LogoGrid folder="pembayaran" logos={METHODS} />;
}
