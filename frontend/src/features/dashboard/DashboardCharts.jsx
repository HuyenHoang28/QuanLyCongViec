import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import ChartCard from './ChartCard.jsx';
import { memberLabel } from './format.js';

const STATUS_COLORS = {
  todo: 'var(--color-muted)',
  doing: 'var(--color-primary)',
  done: 'var(--color-success)',
};

const ON_TIME_COLORS = ['var(--color-success)', 'var(--color-danger)'];

function tooltipStyle() {
  return {
    borderRadius: 8,
    borderColor: 'var(--color-muted)',
    fontSize: 13,
  };
}

export default function DashboardCharts({ kpi, byProject, byMember }) {
  const statusData = [
    { name: 'Cần làm', value: kpi.by_status.todo, key: 'todo' },
    { name: 'Đang làm', value: kpi.by_status.doing, key: 'doing' },
    { name: 'Hoàn thành', value: kpi.by_status.done, key: 'done' },
  ];
  const statusEmpty = statusData.every((item) => item.value === 0);

  const projectData = (byProject || []).map((item) => ({
    name: item.project_name,
    'Cần làm': item.by_status.todo,
    'Đang làm': item.by_status.doing,
    'Hoàn thành': item.by_status.done,
  }));

  const memberData = (byMember || []).map((item) => ({
    name: memberLabel(item),
    'Cần làm': item.by_status.todo,
    'Đang làm': item.by_status.doing,
    'Hoàn thành': item.by_status.done,
  }));

  const onTimeData = [
    { name: 'Đúng hạn', value: kpi.on_time },
    { name: 'Trễ hạn', value: kpi.late },
  ];
  const onTimeEmpty = kpi.on_time_eligible === 0;

  return (
    <section className="grid gap-4 xl:grid-cols-2">
      <ChartCard
        title="Công việc theo trạng thái"
        empty={statusEmpty}
        emptyMessage="Chưa có công việc để vẽ biểu đồ trạng thái."
      >
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={2}>
              {statusData.map((item) => (
                <Cell key={item.key} fill={STATUS_COLORS[item.key]} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle()} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard
        title="Tỷ lệ hoàn thành đúng hạn và trễ hạn"
        empty={onTimeEmpty}
        emptyMessage="Chưa có công việc hoàn thành đủ ngày để tính tỷ lệ đúng hạn."
      >
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={onTimeData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={2}>
              {onTimeData.map((item, index) => (
                <Cell key={item.name} fill={ON_TIME_COLORS[index]} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle()} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard
        title="Công việc theo dự án"
        empty={projectData.length === 0}
        emptyMessage="Chưa có dữ liệu thống kê theo dự án."
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={projectData} margin={{ top: 8, right: 8, left: 0, bottom: 24 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-muted)" opacity={0.3} />
            <XAxis dataKey="name" interval={0} angle={-15} textAnchor="end" height={50} tick={{ fontSize: 12 }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
            <Tooltip contentStyle={tooltipStyle()} />
            <Legend />
            <Bar dataKey="Cần làm" stackId="status" fill={STATUS_COLORS.todo} />
            <Bar dataKey="Đang làm" stackId="status" fill={STATUS_COLORS.doing} />
            <Bar dataKey="Hoàn thành" stackId="status" fill={STATUS_COLORS.done} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard
        title="Công việc theo thành viên"
        empty={memberData.length === 0}
        emptyMessage="Chưa có dữ liệu thống kê theo thành viên."
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={memberData} margin={{ top: 8, right: 8, left: 0, bottom: 24 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-muted)" opacity={0.3} />
            <XAxis dataKey="name" interval={0} angle={-15} textAnchor="end" height={50} tick={{ fontSize: 12 }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
            <Tooltip contentStyle={tooltipStyle()} />
            <Legend />
            <Bar dataKey="Cần làm" stackId="status" fill={STATUS_COLORS.todo} />
            <Bar dataKey="Đang làm" stackId="status" fill={STATUS_COLORS.doing} />
            <Bar dataKey="Hoàn thành" stackId="status" fill={STATUS_COLORS.done} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </section>
  );
}
