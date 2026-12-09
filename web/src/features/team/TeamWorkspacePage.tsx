import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { AuthPanel } from './AuthPanel';
import { AttendancePage } from './AttendancePage';
import { PayrollPage } from './PayrollPage';

type Tab = 'attendance' | 'payroll';

export function TeamWorkspacePage() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<Tab>('attendance');

  useEffect(() => {
    if (!supabase) { setReady(true); return; }
    void supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession));
    return () => data.subscription.unsubscribe();
  }, []);

  async function signOut() { await supabase?.auth.signOut(); }

  if (!isSupabaseConfigured) return <section className="page-stack"><SetupSummary /></section>;
  if (!ready) return <div className="empty-state">Đang kiểm tra phiên đăng nhập...</div>;
  if (!session) return <AuthPanel />;

  return (
    <section className="page-stack">
      <div className="team-toolbar"><div><h2>Team Workspace</h2><p>{session.user.email}</p></div><button className="text-button" type="button" onClick={() => void signOut()}>Đăng xuất</button></div>
      <nav className="filter-tabs">
        <button className={tab === 'attendance' ? 'active' : ''} type="button" onClick={() => setTab('attendance')}>Chấm công</button>
        <button className={tab === 'payroll' ? 'active' : ''} type="button" onClick={() => setTab('payroll')}>Bảng lương</button>
      </nav>
      {tab === 'attendance' ? <AttendancePage /> : <PayrollPage />}
    </section>
  );
}

function SetupSummary() {
  return <section className="setup-card">
    <h2>Team Workspace · Supabase</h2>
    <p>Khu vực nhân sự đang chờ cấu hình môi trường. Dữ liệu công và lương chính thức không được lưu trong localStorage.</p>
    <ul>
      <li>Sao chép <code>web/.env.example</code> thành <code>web/.env.local</code>.</li>
      <li>Kiểm tra hai biến <code>VITE_SUPABASE_URL</code> và <code>VITE_SUPABASE_PUBLISHABLE_KEY</code>.</li>
      <li>Khởi động lại Vite sau khi thay đổi biến môi trường.</li>
    </ul>
  </section>;
}
