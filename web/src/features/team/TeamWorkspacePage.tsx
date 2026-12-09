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

  if (!isSupabaseConfigured) return <section className="page-stack"><SetupSummary /><AuthPanel /></section>;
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
  return <section className="setup-card"><h2>Team Workspace · Supabase</h2><p>Phân khu nhân sự đang ở chế độ chờ cấu hình backend. Không sử dụng localStorage để lưu công hoặc lương thật.</p><ul><li>Đăng nhập nhân viên</li><li>Ghi giờ vào ca / nghỉ / kết thúc ca bằng thời gian server</li><li>Nhân viên chỉ xem lịch sử và bảng lương của chính mình</li><li>Quản lý duyệt bảng công và kỳ lương</li></ul></section>;
}