import { useState } from 'react';
import AuthField from './AuthField.jsx';
import SubmitButton from './SubmitButton.jsx';
import { useRegister } from './useAuth.js';

const EMPTY = { displayName: '', email: '', password: '', confirmPassword: '' };

export default function RegisterForm({ onSuccess }) {
  const registerMutation = useRegister();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  }

  function validate() {
    const next = {};
    if (!values.displayName.trim()) next.displayName = 'Vui lòng nhập tên hiển thị';
    if (!values.email.trim()) next.email = 'Vui lòng nhập email';
    else if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) next.email = 'Email không hợp lệ';
    if (!values.password) next.password = 'Vui lòng nhập mật khẩu';
    if (values.confirmPassword !== values.password) {
      next.confirmPassword = 'Mật khẩu nhập lại không khớp';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!validate()) return;
    registerMutation.mutate(
      {
        displayName: values.displayName.trim(),
        email: values.email.trim(),
        password: values.password,
      },
      { onSuccess },
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {registerMutation.isError && (
        <p role="alert" className="rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
          {registerMutation.error.message}
        </p>
      )}
      <AuthField
        id="displayName"
        label="Tên hiển thị"
        autoComplete="name"
        value={values.displayName}
        onChange={handleChange}
        error={errors.displayName}
      />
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
        autoComplete="new-password"
        value={values.password}
        onChange={handleChange}
        error={errors.password}
      />
      <AuthField
        id="confirmPassword"
        type="password"
        label="Nhập lại mật khẩu"
        autoComplete="new-password"
        value={values.confirmPassword}
        onChange={handleChange}
        error={errors.confirmPassword}
      />
      <SubmitButton loading={registerMutation.isPending} loadingText="Đang tạo tài khoản...">
        Đăng ký
      </SubmitButton>
    </form>
  );
}
