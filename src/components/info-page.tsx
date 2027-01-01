import { Breadcrumb } from "./ui/breadcrumb";

export type InfoSection = { title: string; points: string[] };

/** Plain text page for "Tentang", privacy, and terms. */
export function InfoPage({ title, intro, sections }: { title: string; intro: string; sections: InfoSection[] }) {
  return (
    <>
      <Breadcrumb items={[{ label: "Beranda", href: "/" }, { label: title }]} />
      <article className="wadah max-w-3xl! pt-8">
        <h1 className="text-3xl font-semibold">{title}</h1>
        <p className="mt-3">{intro}</p>
        {sections.map((section) => (
          <section key={section.title} className="mt-8">
            <h2 className="text-xl font-medium">{section.title}</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              {section.points.map((point) => <li key={point}>{point}</li>)}
            </ul>
          </section>
        ))}
      </article>
    </>
  );
}
