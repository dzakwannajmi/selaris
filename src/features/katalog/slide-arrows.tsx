import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";

const arrow =
  "absolute top-1/2 z-10 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-kapas text-tinta shadow-md hover:bg-ulin-muda disabled:cursor-default disabled:opacity-35 disabled:hover:bg-kapas";

type SlideArrowsProps = { active: number; count: number; onChange: (index: number) => void };

/** Previous and next buttons on the sides of a picture. The parent has to be positioned. */
export function SlideArrows({ active, count, onChange }: SlideArrowsProps) {
  if (count < 2) return null;
  return (
    <>
      <button type="button" className={`${arrow} left-2`} disabled={active === 0} onClick={() => onChange(active - 1)}>
        <ChevronLeftIcon className="size-10" />
        <span className="sr-only">Gambar sebelumnya</span>
      </button>
      <button type="button" className={`${arrow} right-2`} disabled={active === count - 1} onClick={() => onChange(active + 1)}>
        <ChevronRightIcon className="size-10" />
        <span className="sr-only">Gambar berikutnya</span>
      </button>
    </>
  );
}
