import { useQuery } from '@tanstack/react-query';
import { apiFetch } from './api/client.js';

export default function App() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['health'],
    queryFn: () => apiFetch('/api/health'),
  });

  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="text-2xl font-bold">Quản lý công việc</h1>
      {isLoading && <p>Đang kết nối...</p>}
      {isError && <p className="text-danger">Không kết nối được backend</p>}
      {data && <p className="text-success">Backend: {data.status}</p>}
    </main>
  );
}
