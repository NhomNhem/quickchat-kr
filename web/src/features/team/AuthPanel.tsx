import { useState, type FormEvent } from 'react';
import { supabase } from '../../lib/supabase';

export function AuthPanel() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>, mode: 'signin' | 'signup') {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true); setMessage('');
    try {
      const result = mode === 'signin'
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });
      if (result.error) throw result.error;
      setMessage(mode === 'signin' ? 'Đăng nhập thành công.' : 'Tạo tài khoản xong. Tùy cấu hình Supabase, bạn có thể cần xác nhận email trước khi đăng nhập.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Không thể xác thực tài khoản.');
    } finally { setBusy(false); }
  }

  return (
    <section className="auth-card">
      <h2>Đăng nhập nhân viên</h2>
      <p>Nhân viên dùng tài khoản được quản lý cấp. Sau khi tạo tài khoản, quản lý cần liên kết tài khoản với hồ sơ nhân viên trong danh sách nhân sự.</p>
      <form className="auth-form" onSubmit={(event) => submit(event, 'signin')}>
        <label>Email<input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <label>Mật khẩu<input type="password" autoComplete="current-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
        <button className="button button-primary" disabled={busy} type="submit">{busy ? 'Đang xử lý...' : 'Đăng nhập'}</button>
        <button className="text-button" disabled={busy} type="button" onClick={(event) => { const form = event.currentTarget.form; if (form) void submit(new Event('submit') as unknown as FormEvent<HTMLFormElement>, 'signup'); }}>Tạo tài khoản mới</button>
      </form>
      {message ? <p className="form-message" role="status">{message}</p> : null}
    </section>
  );
}