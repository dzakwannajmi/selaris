import { LogoGrid } from "./logo-grid";

/*
 * Files in public/pengiriman, trademarks of their owners. Sellers ship with a courier of their
 * choice and type in the tracking number; nothing here talks to a courier's system.
 * dash.svg is plain lettering, not the official logo.
 */
const COURIERS = [
  { file: "jne.png", name: "JNE" },
  { file: "pos.svg", name: "Pos Indonesia" },
  { file: "sap.svg", name: "SAP Express" },
  { file: "indopaket.png", name: "Indopaket" },
  { file: "idexpress.svg", name: "ID Express" },
  { file: "paxel.svg", name: "Paxel" },
  { file: "jnt.svg", name: "J&T Express" },
  { file: "dash.svg", name: "Dash" },
];

export function ShippingLogos() {
  return <LogoGrid folder="pengiriman" logos={COURIERS} />;
}
