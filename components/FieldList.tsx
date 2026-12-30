/** Labelled facts about an update. */
export function FieldList({ items }: { items: { key: string; label: string; value: React.ReactNode }[] }) {
  return (
    <dl className="divide-y divide-line border-y border-line">
      {items.map((i) => (
        <div key={i.key} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 py-3">
          <dt className="text-muted">{i.label}</dt>
          <dd className="font-semibold text-ink">{i.value}</dd>
        </div>
      ))}
    </dl>
  );
}
