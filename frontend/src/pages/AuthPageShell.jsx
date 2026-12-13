import { Link } from 'react-router-dom';

// Khung chung cho trang đăng nhập / đăng ký.
export default function AuthPageShell({ title, children, footerText, footerLink, footerLabel }) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-8">
      <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-sm sm:p-8">
        <p className="text-center text-sm font-semibold text-primary">Quản lý công việc</p>
        <h1 className="mb-6 mt-1 text-center text-2xl font-bold">{title}</h1>
        {children}
        <p className="mt-6 text-center text-sm text-muted">
          {footerText}{' '}
          <Link to={footerLink} className="font-medium text-primary hover:underline">
            {footerLabel}
          </Link>
        </p>
      </div>
    </main>
  );
}
