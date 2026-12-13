import { useEffect, useReducer } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { AUTH_EXPIRED_EVENT, getToken } from '../../api/client.js';
import { useCurrentUser } from './useAuth.js';

// Bọc các trang cần đăng nhập. Chỉ để tiện dùng: phân quyền thật do backend quyết định.
export default function RequireAuth({ children }) {
  const location = useLocation();
  const [, rerender] = useReducer((n) => n + 1, 0);
  const { data: user, isPending, isError, error, refetch } = useCurrentUser();

  // Token hết hạn ở bất kỳ request nào -> client.js xoá token và phát sự kiện này.
  useEffect(() => {
    window.addEventListener(AUTH_EXPIRED_EVENT, rerender);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, rerender);
  }, []);

  if (!getToken() || error?.status === 401) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center text-muted" role="status">
        Đang tải...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 p-4 text-center">
        <p className="text-danger">{error.message}</p>
        <button
          type="button"
          onClick={() => refetch()}
          className="rounded-md border border-muted/40 px-4 py-2 hover:bg-muted/10"
        >
          Thử lại
        </button>
      </div>
    );
  }

  return children(user);
}
