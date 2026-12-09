import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

type PayrollEntry = {
  id: string; period_start: string; period_end: string; regular_minutes: number;
  overtime_minutes: number; gross_amount: number; deductions: number; net_amount: number;
  currency: string; status: string;
};

export function PayrollPage() {
  const [entries, setEntries] = useState<PayrollEntry[]>([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let alive = true;
    async function load() {
      if (!supabase) return;
      const result = await supabase.from('payroll_entries')
        .select('id,period_start,period_end,regular_minutes,overtime_minutes,gross_amount,deductions,net_amount,currency,status')
        .order('period_start', { ascending: false }).limit(12);
      if (!alive) return;
      if (result.error) setMessage(result.error.message);
      else setEntries((result.data || []) as PayrollEntry[]);
    }
    void load();
    return () => { alive = false; };
  }, []);

  if (!supabase) return <div className="setup-card"><h2>Bảng lương</h2><p>Kết nối Supabase để hiển thị bảng lương. Nhân viên chỉ xem được kỳ lương đã được quản lý duyệt.</p></div>;

  return (
    <section className="page-stack">
      <div className="section-heading page-heading"><div><h2>Bảng lương của tôi</h2><p>Hiển thị các kỳ đã duyệt hoặc đã thanh toán.</p></div><span>{entries.length} kỳ</span></div>
      {message ? <p className="form-message">{message}</p> : null}
      {entries.length === 0 ? <div className="empty-state">Chưa có kỳ lương được công bố.</div> : (
        <div className="payroll-list">
          {entries.map((entry) => <article className="payroll-card" key={entry.id}>
            <div><small>KỲ LƯƠNG</small><strong>{entry.period_start} → {entry.period_end}</strong><span>{entry.status === 'paid' ? 'Đã thanh toán' : 'Đã duyệt'}</span></div>
            <div><small>GIỜ LÀM</small><strong>{(entry.regular_minutes / 60).toFixed(1)}h</strong><span>OT {(entry.overtime_minutes / 60).toFixed(1)}h</span></div>
            <div><small>THỰC NHẬN</small><strong>{Number(entry.net_amount).toLocaleString('vi-VN')} {entry.currency}</strong><span>Khấu trừ {Number(entry.deductions).toLocaleString('vi-VN')}</span></div>
          </article>)}
        </div>
      )}
    </section>
  );
}