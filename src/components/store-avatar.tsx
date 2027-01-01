/** First letters of the store name, shown until the store uploads a logo. */
export function StoreAvatar({ name, className = "size-6 text-xs" }: { name: string; className?: string }) {
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("");
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-ulin-muda font-medium text-ulin ${className}`}
    >
      {initials}
    </span>
  );
}
