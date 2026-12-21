export default function ChartCard({ title, children, empty, emptyMessage }) {
  return (
    <article className="rounded-xl bg-white p-4 shadow-sm">
      <h2 className="text-base font-semibold">{title}</h2>
      {empty ? (
        <p className="mt-8 mb-6 text-center text-sm text-muted">{emptyMessage}</p>
      ) : (
        <div className="mt-3 h-64 w-full min-w-0">{children}</div>
      )}
    </article>
  );
}
