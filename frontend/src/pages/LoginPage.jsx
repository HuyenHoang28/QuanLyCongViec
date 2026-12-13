import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { getToken } from '../api/client.js';
import LoginForm from '../features/auth/LoginForm.jsx';
import AuthPageShell from './AuthPageShell.jsx';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/projects';

  if (getToken()) return <Navigate to={redirectTo} replace />;

  return (
    <AuthPageShell
      title="Đăng nhập"
      footerText="Chưa có tài khoản?"
      footerLink="/register"
      footerLabel="Đăng ký"
    >
      <LoginForm onSuccess={() => navigate(redirectTo, { replace: true })} />
    </AuthPageShell>
  );
}
