import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Avatar, Button, ToastProvider } from '../components/ui';
import { displayNameOf, useLogout } from '../features/auth/useAuth.js';
import NotificationBell from '../features/notifications/NotificationBell.jsx';

// Mục sidebar. Dashboard/Báo cáo (Điệp) thêm vào đây khi có trang.
const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/projects', label: 'Dự án' },
  { to: '/reports', label: 'Báo cáo' },
];

export default function AppLayout({ user }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const logout = useLogout();
  const navigate = useNavigate();
  const name = displayNameOf(user);

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <ToastProvider>
      <div className="flex min-h-screen">
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-30 bg-ink/40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}

        <aside
          className={`fixed inset-y-0 left-0 z-40 flex w-64 max-w-[82vw] flex-col border-r border-border bg-surface p-4 shadow-sm transition-transform lg:static lg:max-w-none lg:translate-x-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="mb-8 flex items-center justify-between gap-2">
            <p className="truncate text-xl font-bold text-primary">Quản lý công việc</p>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Đóng menu"
              className="rounded-md p-1.5 text-muted hover:bg-muted/10 hover:text-ink lg:hidden"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `rounded-[var(--radius-control)] px-3 py-2 font-medium transition-colors ${
                    isActive ? 'bg-primary text-white' : 'text-ink hover:bg-muted/10'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-auto border-t border-border pt-4">
            <div className="flex items-center gap-2.5">
              <Avatar name={name} size="md" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">{name}</p>
                {user?.email && name !== user.email && (
                  <p className="truncate text-xs text-muted">{user.email}</p>
                )}
              </div>
            </div>
            <Button
              variant="secondary"
              size="sm"
              fullWidth
              onClick={handleLogout}
              className="mt-3"
            >
              Đăng xuất
            </Button>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-border bg-surface/95 px-3 backdrop-blur-xs sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-2 lg:hidden">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-md p-2 text-ink hover:bg-muted/10"
                aria-label="Mở menu"
              >
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <p className="truncate font-bold text-primary">Quản lý công việc</p>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <NotificationBell align="right" />
            </div>
          </header>
          <main className="flex-1 p-4 sm:p-6 lg:p-8">
            <Outlet />
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}
