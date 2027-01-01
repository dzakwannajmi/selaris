const base =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-center font-medium transition-colors disabled:cursor-not-allowed disabled:bg-pil disabled:text-abu";

/** Class names shared by buttons and links that look like buttons. */
export const button = {
  primary: `${base} bg-ulin text-kapas hover:bg-ulin-terang`,
  secondary: `${base} border border-ulin bg-kapas text-ulin hover:bg-ulin-muda`,
  /** Only inside a confirmation dialog. */
  danger: `${base} bg-bahaya text-kapas hover:bg-bahaya/85`,
  pill: `${base} bg-tinta text-kapas hover:bg-ulin-terang`,
} as const;
