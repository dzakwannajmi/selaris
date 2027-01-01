type EmptyStateProps = {
  title: string;
  /** Use "h1" when this box is the only heading on the page. */
  as?: "h1" | "p";
  children?: React.ReactNode;
};

export function EmptyState({ title, as: Title = "p", children }: EmptyStateProps) {
  return (
    <div className="rounded-kartu bg-kartu px-6 py-14 text-center">
      <Title className="text-xl font-medium">{title}</Title>
      {children && <div className="mt-2 flex flex-col items-center gap-5 text-abu">{children}</div>}
    </div>
  );
}
