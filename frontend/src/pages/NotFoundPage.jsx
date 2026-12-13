import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 p-4 text-center">
      <p className="text-5xl font-bold text-primary">404</p>
      <p className="text-muted">Không tìm thấy trang bạn yêu cầu.</p>
      <Link to="/" className="font-medium text-primary hover:underline">
        Về trang chủ
      </Link>
    </main>
  );
}
