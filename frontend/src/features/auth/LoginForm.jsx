import { useState } from 'react';
import AuthField from './AuthField.jsx';
import SubmitButton from './SubmitButton.jsx';
import { useLogin } from './useAuth.js';

export default function LoginForm({ onSuccess }) {
  const loginMutation = useLogin();
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  }

  function validate() {
    const next = {};
    if (!values.email.trim()) next.email = 'Vui lòng nhập email';
    if (!values.password) next.password = 'Vui lòng nhập mật khẩu';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!validate()) return;
    loginMutation.mutate(
      { email: values.email.trim(), password: values.password },
      { onSuccess },
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {loginMutation.isError && (
        <p role="alert" className="rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
          {loginMutation.error.message}
        </p>
      )}
      <AuthField
        id="email"
        type="email"
        label="Email"
        autoComplete="email"
        value={values.email}
        onChange={handleChange}
        error={errors.email}
      />
      <AuthField
        id="password"
        type="password"
        label="Mật khẩu"
        autoComplete="current-password"
        value={values.password}
        onChange={handleChange}
        error={errors.password}
      />
      <SubmitButton loading={loginMutation.isPending} loadingText="Đang đăng nhập...">
        Đăng nhập
      </SubmitButton>
    </form>
  );
}
