import { StarIcon } from "@/components/icons";
import { formatRating } from "@/lib/format";

export function StoreRating({ average, count }: { average: number; count: number }) {
  if (count === 0) return <span className="text-abu">Belum ada ulasan</span>;
  return (
    <span className="inline-flex items-center gap-1.5">
      <StarIcon /> <strong>{formatRating(average)}</strong> <span className="text-abu">({count} ulasan)</span>
    </span>
  );
}
