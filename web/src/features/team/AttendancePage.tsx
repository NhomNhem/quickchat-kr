import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

type EventType = 'clock_in' | 'break_start' | 'break_end' | 'clock_out';
type AttendanceEvent = {
  id: string;
  employee_id: string;
  event_type: EventType;
  server_recorded_at: string;
  note: string | null;
  employees?: { display_name: string; employee_code: string | null } | null;
};

const labels: Record<EventType, string> = {
  clock_in: 'Bắt đầu ca',
  break_start: 'Bắt đầu nghỉ',
  break_end: 'Tiếp tục làm',
  clock_out: 'Kết thúc ca',
};

function nextActions(last?: EventType): EventType[] {
  if (!last || last === 'clock_out') return ['clock_in'];
  if (last === 'clock_in') return ['break_start', 'clock_out'];
  if (last === 'break_start') return ['break_end'];
  return ['break_start', 'clock_out'];
}

export function AttendancePage() {
  const [events, setEvents] = useState<AttendanceEvent[]>([]);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [isManager, setIsManager] = useState(false);

  const loadEvents = useCallback(async () => {
    if (!supabase) return;
    const user = await supabase.auth.getUser();
    if (!user.data.user) return;

    const profile = await supabase.from('profiles').select('role').eq('id', user.data.user.id).maybeSingle();
    const manager = profile.data?.role === 'manager' || profile.data?.role === 'owner';
    setIsManager(manager);

    const result = await supabase.from('attendance_events')
      .select('id,employee_id,event_type,server_recorded_at,note,employees(display_name,employee_code)')
      .order('server_recorded_at', { ascending: false }).limit(manager ? 100 : 30);

    if (result.error) setMessage(result.error.message);
    else setEvents((result.data || []) as unknown as AttendanceEvent[]);
  }, []);

  useEffect(() => { void loadEvents(); }, [loadEvents]);

  async function record(eventType: EventType) {
    if (!supabase) return;
    setBusy(true);
    setMessage('');
    const result = await supabase.rpc('record_attendance', {
      p_event_type: eventType,
      p_note: note.trim() || null,
    });
    setBusy(false);
    if (result.error) {
      setMessage(result.error.message);
      return;
    }
    setNote('');
    setMessage('Đã gửi chấm công. Thời gian được ghi bởi máy chủ.');
    await loadEvents();
  }

  if (!supabase) return <SetupNotice />;

  const latest = events.find((event) => !isManager || event.employees?.display_name === undefined)?.event_type;

  return (
    <section className="page-stack">
      <div className="section-heading page-heading">
        <div>
          <h2>{isManager ? 'Theo dõi chấm công toàn đội' : 'Chấm công của tôi'}</h2>
          <p>{isManager ? 'Danh sách sự kiện chấm công toàn đội. Thông tin được lọc theo quyền quản lý.' : 'Ghi nhận bắt đầu ca, nghỉ giữa ca và kết thúc ca.'}</p>
        </div>
        <span>GIỜ MÁY CHỦ</span>
      </div>

      {!isManager ? (
        <div className="attendance-card">
          <div className="attendance-status">
            <small>TRẠNG THÁI GẦN NHẤT</small>
            <strong>{latest ? labels[latest] : 'Chưa bắt đầu ca'}</strong>
            <span>Thời gian lấy từ server, không lấy từ đồng hồ trên điện thoại hoặc máy tính.</span>
          </div>
          <label className="form-label">Ghi chú ca làm (không bắt buộc)
            <textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="Ví dụ: nhận ca farm map Wall 3..." rows={3} />
          </label>
          <div className="attendance-actions">
            {nextActions(latest).map((action) => (
              <button key={action} className={'button ' + (action === 'clock_out' ? 'button-muted' : 'button-primary')} disabled={busy} type="button" onClick={() => void record(action)}>
                {busy ? 'Đang gửi...' : labels[action]}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {message ? <p className="form-message" role="status">{message}</p> : null}
      <section className="content-section">
        <div className="section-heading"><div><h2>Lịch sử gần đây</h2><p>{isManager ? '100 sự kiện mới nhất của đội' : 'Các sự kiện gắn với tài khoản nhân viên hiện tại'}</p></div><span>{events.length} bản ghi</span></div>
        {events.length === 0 ? <div className="empty-state">Chưa có bản ghi chấm công.</div> : (
          <div className="event-list">
            {events.map((event) => (
              <div className="event-row" key={event.id}>
                <strong>{isManager ? event.employees?.display_name || 'Nhân viên' : labels[event.event_type]}</strong>
                <time dateTime={event.server_recorded_at}>{new Date(event.server_recorded_at).toLocaleString('vi-VN')}</time>
                <span>{isManager ? labels[event.event_type] + (event.employees?.employee_code ? ' · ' + event.employees.employee_code : '') : event.note || '—'}</span>
                {isManager && event.note ? <span>Ghi chú: {event.note}</span> : null}
              </div>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}

function SetupNotice() {
  return (
    <section className="setup-card">
      <h2>Chưa kết nối Supabase</h2>
      <p>Form chấm công đã có giao diện và luồng gọi RPC, nhưng cần cấu hình project URL, publishable/anon key và chạy migration database trước khi nhận công thật.</p>
      <ol>
        <li>Tạo project Supabase.</li>
        <li>Chép web/.env.example thành web/.env.local và điền hai biến VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY.</li>
        <li>Chạy migration trong supabase/migrations/0001_team_workspace.sql.</li>
        <li>Tạo hồ sơ employee và liên kết tài khoản nhân viên trong bảng employees.</li>
      </ol>
    </section>
  );
}