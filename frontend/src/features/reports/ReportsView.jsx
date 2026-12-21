import { useState } from 'react';
import DashboardFilters from '../dashboard/DashboardFilters.jsx';
import { formatOnTimeRate } from '../dashboard/format.js';
import { ErrorState, LoadingState } from '../dashboard/QueryState.jsx';
import { useAssigneeOptions, useProjects } from '../dashboard/useDashboard.js';
import ReportsTable from './ReportsTable.jsx';
import { useExportReportCsv, useReport } from './useReports.js';

const INITIAL_FILTERS = {
  preset: 'week',
  projectId: '',
  priority: '',
  assigneeId: '',
  dueFrom: '',
  dueTo: '',
};

export default function ReportsView() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const reportQuery = useReport(filters);
  const projectsQuery = useProjects();
  const membersQuery = useAssigneeOptions(filters.projectId, projectsQuery.data || []);
  const exportMutation = useExportReportCsv();

  function handleExport() {
    exportMutation.mutate(filters);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Báo cáo công việc</h1>
          <p className="mt-1 text-sm text-muted">
            Mặc định xem tuần hiện tại. File CSV dùng đúng bộ lọc đang chọn.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExport}
          disabled={exportMutation.isPending}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {exportMutation.isPending ? 'Đang xuất CSV...' : 'Xuất báo cáo CSV'}
        </button>
      </div>

      {exportMutation.isError && (
        <p role="alert" className="rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
          {exportMutation.error.message}
        </p>
      )}
      {exportMutation.isSuccess && (
        <p role="status" className="rounded-md bg-success/10 px-3 py-2 text-sm text-success">
          Đã tải file {exportMutation.data}
        </p>
      )}

      <DashboardFilters
        filters={filters}
        onChange={setFilters}
        projects={projectsQuery.data || []}
        members={membersQuery.data || []}
        showAssignee
      />

      {reportQuery.isPending && <LoadingState label="Đang tải báo cáo..." />}

      {reportQuery.isError && (
        <ErrorState message={reportQuery.error.message} onRetry={() => reportQuery.refetch()} />
      )}

      {reportQuery.isSuccess && (
        <>
          <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <article className="rounded-xl bg-white p-4 shadow-sm">
              <p className="text-sm text-muted">Tổng số dòng</p>
              <p className="mt-2 text-2xl font-bold text-primary">{reportQuery.data.total}</p>
            </article>
            <article className="rounded-xl bg-white p-4 shadow-sm">
              <p className="text-sm text-muted">Hoàn thành</p>
              <p className="mt-2 text-2xl font-bold text-success">{reportQuery.data.summary.by_status.done}</p>
            </article>
            <article className="rounded-xl bg-white p-4 shadow-sm">
              <p className="text-sm text-muted">Quá hạn</p>
              <p className="mt-2 text-2xl font-bold text-danger">{reportQuery.data.summary.overdue}</p>
            </article>
            <article className="rounded-xl bg-white p-4 shadow-sm">
              <p className="text-sm text-muted">Đúng hạn</p>
              <p className="mt-2 text-2xl font-bold text-success">
                {formatOnTimeRate(reportQuery.data.summary.on_time_rate)}
              </p>
            </article>
          </section>
          <ReportsTable tasks={reportQuery.data.tasks} />
        </>
      )}
    </div>
  );
}
