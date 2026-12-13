import { Navigate, useNavigate } from 'react-router-dom';
import { getToken } from '../api/client.js';
import RegisterForm from '../features/auth/RegisterForm.jsx';
import AuthPageShell from './AuthPageShell.jsx';

export default function RegisterPage() {
  const navigate = useNavigate();

  if (getToken()) return <Navigate to="/projects" replace />;

  return (
    <AuthPageShell
      title="Tạo tài khoản"
      footerText="Đã có tài khoản?"
      footerLink="/login"
      footerLabel="Đăng nhập"
    >
      <RegisterForm onSuccess={() => navigate('/projects', { replace: true })} />
    </AuthPageShell>
  );
}
