import { useState } from 'react';
import DashboardCharts from './DashboardCharts.jsx';
import DashboardFilters from './DashboardFilters.jsx';
import KpiCards from './KpiCards.jsx';
import { EmptyState, ErrorState, LoadingState } from './QueryState.jsx';
import TaskAttentionLists from './TaskAttentionLists.jsx';
import { useDashboard, useProjects } from './useDashboard.js';

const INITIAL_FILTERS = {
  preset: 'all',
  projectId: '',
  priority: '',
  dueFrom: '',
  dueTo: '',
};

export default function DashboardView() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const dashboardQuery = useDashboard(filters);
  const projectsQuery = useProjects();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="mt-1 text-sm text-muted">
          Số liệu lấy trực tiếp từ máy chủ theo bộ lọc hiện tại.
        </p>
      </div>

      <DashboardFilters
        filters={filters}
        onChange={setFilters}
        projects={projectsQuery.data || []}
      />

      {dashboardQuery.isPending && <LoadingState label="Đang tải dashboard..." />}

      {dashboardQuery.isError && (
        <ErrorState message={dashboardQuery.error.message} onRetry={() => dashboardQuery.refetch()} />
      )}

      {dashboardQuery.isSuccess && (
        <>
          {dashboardQuery.data.kpi.total === 0 && (
            <EmptyState message="Không có công việc phù hợp với bộ lọc hiện tại." />
          )}
          <KpiCards kpi={dashboardQuery.data.kpi} />
          <DashboardCharts
            kpi={dashboardQuery.data.kpi}
            byProject={dashboardQuery.data.by_project}
            byMember={dashboardQuery.data.by_member}
          />
          <TaskAttentionLists
            overdue={dashboardQuery.data.overdue_tasks}
            today={dashboardQuery.data.today_tasks}
            upcoming={dashboardQuery.data.upcoming_tasks}
          />
        </>
      )}
    </div>
  );
}
