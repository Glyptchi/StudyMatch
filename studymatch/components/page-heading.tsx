export function PageHeading({ title, description }: { title: string; description: string }) {
  return (
    <div className="mb-8">
      <p className="mb-2 text-sm font-semibold tracking-widest text-indigo-600 uppercase">StudyMatch</p>
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">{title}</h1>
      <p className="mt-3 text-slate-500">{description}</p>
    </div>
  );
}
