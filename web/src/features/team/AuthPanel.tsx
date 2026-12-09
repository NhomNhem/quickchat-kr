import { useState, type FormEvent } from 'react';
import { supabase } from '../../lib/supabase';

type AuthMode = 'signin' | 'signup';

export function AuthPanel() {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) {
      setMessage('Supabase chưa được cấu hình. Hãy kiểm tra web/.env.local.');
      return;
    }

    setBusy(true);
    setMessage('');
    try {
      const result = mode === 'signin'
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({
            email,
            password,
            options: { data: { display_name: displayName.trim() } },
          });

      if (result.error) throw result.error;
      setMessage(mode === 'signin'
        ? 'Đăng nhập thành công.'
        : 'Đã tạo tài khoản. Hãy xác nhận email nếu Supabase yêu cầu. Tài khoản mới mặc định có quyền player; quyền owner phải được cấp riêng trong bước khởi tạo.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Không thể xác thực tài khoản.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-card">
      <h2>{mode === 'signin' ? 'Đăng nhập Team Workspace' : 'Tạo tài khoản'}</h2>
      <p>Nhân viên dùng tài khoản riêng. Tài khoản đăng ký mới không tự có quyền quản lý.</p>
      <form className="auth-form" onSubmit={(event) => void submit(event)}>
        {mode === 'signup' ? (
          <label>Họ tên hiển thị
            <input value={displayName} onChange={(event) => setDisplayName(event.target.value)} autoComplete="name" maxLength={100} required />
          </label>
        ) : null}
        <label>Email
          <input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <label>Mật khẩu
          <input type="password" autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} />
        </label>
        <button className="button button-primary" disabled={busy} type="submit">
          {busy ? 'Đang xử lý...' : mode === 'signin' ? 'Đăng nhập' : 'Đăng ký'}
        </button>
        <button className="text-button" disabled={busy} type="button" onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setMessage(''); }}>
          {mode === 'signin' ? 'Chưa có tài khoản? Đăng ký' : 'Đã có tài khoản? Đăng nhập'}
        </button>
      </form>
      {message ? <p className="form-message" role="status">{message}</p> : null}
    </section>
  );
}
