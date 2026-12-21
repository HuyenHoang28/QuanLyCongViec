import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ToastProvider } from '../components/ui';
import { displayNameOf, useLogout } from '../features/auth/useAuth.js';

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
            className="fixed inset-0 z-30 bg-black/40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}

        <aside
          className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-white p-4 shadow-sm transition-transform lg:static lg:translate-x-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <p className="mb-8 text-xl font-bold text-primary">Quản lý công việc</p>
          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `rounded-md px-3 py-2 font-medium ${
                    isActive ? 'bg-primary text-white' : 'hover:bg-muted/10'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-auto border-t border-muted/20 pt-4">
            <div className="flex items-center gap-2">
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-bold text-primary"
                aria-hidden="true"
              >
                {name.charAt(0).toUpperCase() || '?'}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{name}</p>
                {user?.email && name !== user.email && (
                  <p className="truncate text-xs text-muted">{user.email}</p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-3 w-full rounded-md border border-muted/40 px-3 py-2 text-sm hover:bg-muted/10"
            >
              Đăng xuất
            </button>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-muted/20 bg-white p-3 lg:hidden">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-md p-2 hover:bg-muted/10"
              aria-label="Mở menu"
            >
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <p className="font-bold text-primary">Quản lý công việc</p>
          </header>
          <main className="flex-1 p-4 sm:p-6 lg:p-8">
            <Outlet />
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}
