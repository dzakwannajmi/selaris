type PageTitleProps = { title: string; children?: React.ReactNode };

/** Heading of a dashboard page, with its main action beside it. */
export function PageTitle({ title, children }: PageTitleProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <h1 className="text-2xl font-medium md:text-[1.75rem]">{title}</h1>
      {children}
    </div>
  );
}
