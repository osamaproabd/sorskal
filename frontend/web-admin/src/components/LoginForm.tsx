import { FormEvent, useState } from 'react';
import { LoginPayload } from '../api';

interface Props {
  onSubmit: (payload: LoginPayload) => Promise<void>;
  isLoading: boolean;
  error?: string;
}

export function LoginForm({ onSubmit, isLoading, error }: Props) {
  const [form, setForm] = useState<LoginPayload>({ username: '', password: '' });

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    await onSubmit(form);
  };

  return (
    <form className="form-grid" onSubmit={handleSubmit}>
      <h1>تسجيل دخول المدير</h1>
      <label>
        اسم المستخدم
        <input
          value={form.username}
          onChange={(event) => setForm((prev) => ({ ...prev, username: event.target.value }))}
          placeholder="admin"
          required
        />
      </label>
      <label>
        كلمة المرور
        <input
          value={form.password}
          onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
          placeholder="********"
          type="password"
          required
        />
      </label>
      {error && <p style={{ color: '#b91c1c' }}>{error}</p>}
      <button type="submit" disabled={isLoading}>
        {isLoading ? 'جارٍ تسجيل الدخول...' : 'دخول'}
      </button>
    </form>
  );
}
