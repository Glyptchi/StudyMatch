export function PageHeading({ title, description }: { title: string; description: string }) {
  return (
    <div className="mb-6 shrink-0">
      <h1 className="text-2xl font-bold leading-tight tracking-tight text-slate-900 lg:text-3xl">{title}</h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-500">{description}</p>
    </div>
  );
}
