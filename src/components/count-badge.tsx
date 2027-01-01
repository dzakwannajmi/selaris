/** Small number on an icon in the header. The icon's own text says the number for screen readers. */
export function CountBadge({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <span aria-hidden="true" className="absolute top-0.5 right-0.5 min-w-5 rounded-full bg-bahaya px-1 text-center text-sm leading-5 font-medium text-kapas">
      {count > 99 ? "99+" : count}
    </span>
  );
}
