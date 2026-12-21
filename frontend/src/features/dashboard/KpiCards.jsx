import { formatOnTimeRate } from './format.js';

const CARDS = [
  { key: 'total', label: 'Tổng số công việc', tone: 'text-primary', pick: (kpi) => kpi.total },
  { key: 'todo', label: 'Cần thực hiện', tone: 'text-muted', pick: (kpi) => kpi.by_status.todo },
  { key: 'doing', label: 'Đang thực hiện', tone: 'text-primary', pick: (kpi) => kpi.by_status.doing },
  { key: 'done', label: 'Đã hoàn thành', tone: 'text-success', pick: (kpi) => kpi.by_status.done },
  { key: 'overdue', label: 'Quá hạn', tone: 'text-danger', pick: (kpi) => kpi.overdue },
  {
    key: 'rate',
    label: 'Tỷ lệ hoàn thành đúng hạn',
    tone: 'text-success',
    pick: (kpi) => formatOnTimeRate(kpi.on_time_rate),
  },
];

export default function KpiCards({ kpi }) {
  return (
    <section className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
      {CARDS.map((card) => (
        <article key={card.key} className="rounded-xl bg-white p-4 shadow-sm">
          <p className="text-sm text-muted">{card.label}</p>
          <p className={`mt-2 text-2xl font-bold sm:text-3xl ${card.tone}`}>{card.pick(kpi)}</p>
        </article>
      ))}
    </section>
  );
}
