const TONES = {
  wait: "bg-kunyit-muda text-tinta",
  active: "bg-ulin-muda text-ulin",
  travel: "bg-sungai-muda text-sungai",
  good: "bg-purun-muda text-purun",
  bad: "bg-bahaya-muda text-bahaya",
} as const;

export type Tone = keyof typeof TONES;

export function Badge({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return <span className={`inline-block rounded-full px-3 py-0.5 text-sm font-medium whitespace-nowrap ${TONES[tone]}`}>{children}</span>;
}
