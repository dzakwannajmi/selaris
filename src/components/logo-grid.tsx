/* eslint-disable @next/next/no-img-element -- small static logos need no optimisation */

export function LogoGrid({ folder, logos }: { folder: string; logos: { file: string; name: string }[] }) {
  return (
    <ul className="mt-3 grid max-w-72 grid-cols-4 gap-1.5">
      {logos.map(({ file, name }) => (
        <li key={file} className="grid h-10 place-items-center rounded-kontrol bg-kapas px-1.5">
          <img src={`/${folder}/${file}`} alt={name} loading="lazy" className="h-5 w-full object-contain" />
        </li>
      ))}
    </ul>
  );
}
