import { formatDateTime, formatRupiah } from "@/lib/format";
import { canvasPicture } from "@/lib/upload";

export interface Receipt {
  code: string;
  channel: string;
  number: string;
  storeName: string;
  total: number;
}

/**
 * Draws the receipt of a simulated payment, so the seller has something to check. It says on it,
 * twice, that it is a simulation and must never look like the receipt of a real bank.
 */
export async function drawReceipt(receipt: Receipt): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = 900;
  canvas.height = 1100;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("No canvas");
  const styles = getComputedStyle(document.documentElement);
  const ink = styles.getPropertyValue("--color-tinta");
  const grey = styles.getPropertyValue("--color-abu");
  const write = (text: string, y: number, font: string, color = ink) => {
    context.font = `${font} system-ui, sans-serif`;
    context.fillStyle = color;
    context.fillText(text, 80, y, 740);
  };

  context.fillStyle = styles.getPropertyValue("--color-kapas");
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = styles.getPropertyValue("--color-kunyit-muda");
  context.fillRect(0, 0, canvas.width, 130);
  write("BUKTI SIMULASI, BUKAN PEMBAYARAN ASLI", 80, "600 34px");
  write(formatRupiah(receipt.total), 270, "600 72px");
  write("Pembayaran simulasi berhasil", 330, "400 34px", grey);
  const rows = [
    ["Kode pesanan", receipt.code],
    ["Untuk toko", receipt.storeName],
    ["Dibayar lewat", receipt.channel],
    ["Nomor pembayaran", receipt.number],
    ["Waktu", formatDateTime(new Date().toISOString())],
  ];
  rows.forEach(([label, value], index) => {
    write(label, 440 + index * 110, "400 28px", grey);
    write(value, 482 + index * 110, "500 36px");
  });
  write("Dibuat oleh Selaris untuk tugas kuliah. Tidak ada uang yang berpindah.", 1040, "400 24px", grey);
  return canvasPicture(canvas);
}
