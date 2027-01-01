import { EyeIcon, ScissorsIcon } from "@/components/icons";
import type { CatalogProduct } from "./types";

export function ProductInfo({ product }: { product: CatalogProduct }) {
  const care = [
    { icon: <ScissorsIcon />, label: "Bahan", value: product.material },
    { icon: <EyeIcon />, label: "Petunjuk perawatan", value: product.care },
  ].filter((item) => item.value);
  const details = [
    ["SKU", product.sku],
    ["Warna", product.color],
    ["Motif", product.motif],
    ["Kategori", product.categoryName],
  ];

  return (
    <>
      <p className="whitespace-pre-line">{product.description}</p>

      {care.length > 0 && <h3 className="mt-6 text-lg font-medium">Bahan &amp; perawatan</h3>}
      <dl className="mt-1">
        {care.map(({ icon, label, value }) => (
          <div key={label} className="grid gap-x-4 gap-y-1 border-b-2 border-garis-halus py-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <dt className="flex items-start gap-3 font-medium">
              <span className="mt-0.5">{icon}</span>
              {label}
            </dt>
            <dd className="pl-8 sm:pl-0">{value}</dd>
          </div>
        ))}
      </dl>

      <h3 className="mt-6 text-lg font-medium">Rincian</h3>
      <dl className="mt-1">
        {details.map(
          ([label, value]) =>
            value && (
              <div key={label} className="flex gap-1">
                <dt className="font-medium after:content-[':']">{label}</dt>
                <dd>{value}</dd>
              </div>
            ),
        )}
      </dl>
    </>
  );
}
