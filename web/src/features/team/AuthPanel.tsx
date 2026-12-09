import { useState, type FormEvent } from 'react';
import { supabase } from '../../lib/supabase';

export function AuthPanel() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function authenticate(mode: 'signin' | 'signup', event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setMessage('');
    try {
      const result = mode === 'signin'
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });
      if (result.error) throw result.error;
      setMessage(mode === 'signin'
        ? 'Đăng nhập thành công.'
        : 'Đã tạo tài khoản. Tùy cấu hình Supabase, bạn có thể cần xác nhận email trước khi đăng nhập.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Không thể xác thực tài khoản.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-card">
      <h2>Đăng nhập nhân viên</h2>
      <p>Nhân viên dùng tài khoản được quản lý cấp. Sau khi tạo tài khoản, quản lý cần liên kết user_id với hồ sơ nhân viên trong bảng employees.</p>
      <form className="auth-form" onSubmit={(event) => void authenticate('signin', event)}>
        <label>Email<input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <label>Mật khẩu<input type="password" autoComplete="current-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
        <button className="button button-primary" disabled={busy} type="submit">{busy ? 'Đang xử lý...' : 'Đăng nhập'}</button>
        <button className="text-button" disabled={busy} type="button" onClick={() => void authenticate('signup')}>Tạo tài khoản mới</button>
      </form>
      {message ? <p className="form-message" role="status">{message}</p> : null}
    </section>
  );
}