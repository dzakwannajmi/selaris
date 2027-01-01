import { ActionDialog } from "@/components/ui/action-dialog";
import { button } from "@/components/ui/button";
import { formatRupiah } from "@/lib/format";
import { updateStoreOrder } from "./actions";
import { findChannel } from "./payment";
import type { Order } from "./queries";

/** The steps that fit the current status. The database refuses any other. */
export function SellerActions({ order }: { order: Order }) {
  const step = (action: string) => ({ action: updateStoreOrder, hidden: { id: order.id, action } });
  const cancel = (
    <ActionDialog
      {...step("batalkan")}
      label="Batalkan pesanan"
      busy="Membatalkan..."
      title="Batalkan pesanan ini?"
      field={{ name: "reason", label: "Alasan", hint: "Pembeli akan membacanya.", long: true, maxLength: 300 }}
      danger
    >
      <p>Barangnya kembali ke stok. Pesanan yang batal tidak bisa dibuka lagi.</p>
    </ActionDialog>
  );

  switch (order.status) {
    case "menunggu_pembayaran":
      return cancel;
    case "menunggu_konfirmasi":
      return (
        <>
          <ActionDialog {...step("konfirmasi")} label="Terima pembayaran" busy="Menyimpan..." title="Terima pembayaran?" className={button.primary}>
            <p>Pastikan bukti menunjukkan {formatRupiah(order.total)} lewat {findChannel(order.channel).name}. Setelah ini barang bisa disiapkan.</p>
          </ActionDialog>
          <ActionDialog
            {...step("tolak_bukti")}
            label="Tolak bukti"
            busy="Menyimpan..."
            title="Tolak bukti pembayaran?"
            field={{ name: "reason", label: "Alasan", hint: "Pembeli akan membacanya, lalu mengunggah bukti baru.", long: true, maxLength: 300 }}
          >
            <p>Pesanan kembali menunggu pembayaran.</p>
          </ActionDialog>
          {cancel}
        </>
      );
    case "diproses":
      return (
        <>
          <ActionDialog
            {...step("kirim")}
            label="Kirim barang"
            busy="Menyimpan..."
            title="Kirim barang"
            field={{ name: "tracking", label: "Nomor resi", hint: "Pembeli memakainya untuk melacak kiriman.", maxLength: 50 }}
            className={button.primary}
          >
            <p>Isi nomor resi dari jasa pengiriman untuk {order.recipient.name}.</p>
          </ActionDialog>
          {cancel}
        </>
      );
    case "dikirim":
      return (
        <ActionDialog {...step("selesaikan")} label="Tandai selesai" busy="Menyimpan..." title="Tandai pesanan selesai?">
          <p>Pakai ini kalau barang sudah sampai tetapi pembeli belum menekan tombol terima.</p>
        </ActionDialog>
      );
    default:
      return null;
  }
}
