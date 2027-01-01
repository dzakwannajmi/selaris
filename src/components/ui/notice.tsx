const TONES = { info: "bg-kartu", wait: "bg-kunyit-muda", good: "bg-purun-muda", bad: "bg-bahaya-muda" } as const;

/** A coloured box for something the reader has to know before going on. */
export function Notice({ tone = "info", children }: { tone?: keyof typeof TONES; children: React.ReactNode }) {
  return <div className={`rounded-kartu px-5 py-4 ${TONES[tone]}`}>{children}</div>;
}
