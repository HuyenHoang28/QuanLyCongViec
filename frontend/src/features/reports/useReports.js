import { useMutation, useQuery } from '@tanstack/react-query';
import { downloadReportCsv, getReport } from '../../api/reports.js';

export function useReport(filters) {
  return useQuery({
    queryKey: ['reports', filters],
    queryFn: () => getReport(filters),
  });
}

export function useExportReportCsv() {
  return useMutation({
    mutationFn: downloadReportCsv,
  });
}
