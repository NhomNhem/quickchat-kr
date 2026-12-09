import { useEffect, useState, type FormEvent } from 'react';
import { supabase } from '../../lib/supabase';

type Employee = { id: string; display_name: string; employee_code: string | null };
type PayrollEntry = {
  id: string; employee_id: string; period_start: string; period_end: string;
  regular_minutes: number; overtime_minutes: number; gross_amount: number;
  deductions: number; net_amount: number; currency: string; status: string;
  employees?: { display_name: string } | null;
};
type Calculation = {
  gross_amount: number; net_amount: number; currency: string; calculation_snapshot: Record<string, unknown>;
};

export function PayrollPage() {
  const [entries, setEntries] = useState<PayrollEntry[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isManager, setIsManager] = useState(false);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [employeeId, setEmployeeId] = useState('');
  const [periodStart, setPeriodStart] = useState(new Date().toISOString().slice(0, 10));
  const [periodEnd, setPeriodEnd] = useState(new Date().toISOString().slice(0, 10));
  const [regularHours, setRegularHours] = useState('0');
  const [overtimeHours, setOvertimeHours] = useState('0');
  const [shifts, setShifts] = useState('0');
  const [units, setUnits] = useState('0');
  const [bonus, setBonus] = useState('0');
  const [deductions, setDeductions] = useState('0');
  const [calculation, setCalculation] = useState<Calculation | null>(null);
  const [savedEntryId, setSavedEntryId] = useState('');
  const [payBasis, setPayBasis] = useState<'hourly' | 'per_shift' | 'per_unit' | 'fixed_period' | 'mixed'>('hourly');
  const [currency, setCurrency] = useState('VND');
  const [hourlyRate, setHourlyRate] = useState('0');
  const [shiftRate, setShiftRate] = useState('0');
  const [unitRate, setUnitRate] = useState('0');
  const [fixedAmount, setFixedAmount] = useState('0');
  const [overtimeMultiplier, setOvertimeMultiplier] = useState('1.5');
  const [rateEffectiveFrom, setRateEffectiveFrom] = useState(new Date().toISOString().slice(0, 10));

  async function load() {
    if (!supabase) return;
    const currentUser = await supabase.auth.getUser();
    if (!currentUser.data.user) return;

    const profile = await supabase.from('profiles').select('role').eq('id', currentUser.data.user.id).maybeSingle();
    const manager = profile.data?.role === 'manager' || profile.data?.role === 'owner';
    setIsManager(manager);

    if (manager) {
      const staff = await supabase.from('employees').select('id,display_name,employee_code').eq('status', 'active').order('display_name');
      if (staff.error) setMessage(staff.error.message);
      else {
        const rows = (staff.data || []) as Employee[];
        setEmployees(rows);
        if (!employeeId && rows[0]) setEmployeeId(rows[0].id);
      }
    }

    const result = await supabase.from('payroll_entries')
      .select('id,employee_id,period_start,period_end,regular_minutes,overtime_minutes,gross_amount,deductions,net_amount,currency,status,employees(display_name)')
      .order('period_start', { ascending: false }).limit(30);
    if (result.error) setMessage(result.error.message);
    else setEntries((result.data || []) as unknown as PayrollEntry[]);
  }

  useEffect(() => { void load(); }, []);



  async function savePayRate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !employeeId) return;
    setBusy(true); setMessage('');
    const result = await supabase.from('employee_pay_rates').insert({
      employee_id: employeeId,
      pay_basis: payBasis,
      currency: currency.trim().toUpperCase(),
      hourly_rate: Number(hourlyRate),
      shift_rate: Number(shiftRate),
      unit_rate: Number(unitRate),
      fixed_period_amount: Number(fixedAmount),
      overtime_multiplier: Number(overtimeMultiplier),
      effective_from: rateEffectiveFrom,
    });
    setBusy(false);
    if (result.error) setMessage(result.error.message);
    else setMessage('Đã lưu mức lương mới. Mức này được áp dụng theo ngày hiệu lực, các bản ghi mức cũ vẫn được giữ.');
  }

  async function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !employeeId) return;
    if (periodEnd < periodStart) {
      setMessage('Ngày kết thúc phải bằng hoặc sau ngày bắt đầu.');
      return;
    }
    setBusy(true); setMessage(''); setSavedEntryId('');
    try {
      const result = await supabase.rpc('calculate_pay_amount', {
        p_employee_id: employeeId,
        p_regular_minutes: Math.round(Number(regularHours) * 60),
        p_overtime_minutes: Math.round(Number(overtimeHours) * 60),
        p_shifts: Number(shifts),
        p_units: Number(units),
        p_bonus: Number(bonus),
        p_deductions: Number(deductions),
        p_for_date: periodEnd,
      });
      if (result.error) throw result.error;
      const row = (Array.isArray(result.data) ? result.data[0] : result.data) as Calculation | null;
      if (!row) throw new Error('Database không trả về kết quả tính lương.');
      setCalculation(row);
      setMessage('Đã tính thử trên database. Hãy kiểm tra số liệu trước khi lưu bản nháp.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Không thể tính lương.');
    } finally { setBusy(false); }
  }

  async function saveDraft() {
    if (!supabase || !calculation || !employeeId) return;
    setBusy(true); setMessage('');
    try {
      const period = await supabase.from('payroll_periods').select('id,status')
        .eq('period_start', periodStart).eq('period_end', periodEnd).maybeSingle();
      if (period.error) throw period.error;
      if (period.data && ['approved','paid'].includes(period.data.status)) {
        throw new Error('Kỳ lương này đã được duyệt hoặc thanh toán, không thể ghi đè.');
      }

      let periodId = period.data?.id;
      if (!periodId) {
        const created = await supabase.from('payroll_periods').insert({
          period_name: periodStart + ' → ' + periodEnd,
          period_start: periodStart, period_end: periodEnd, status: 'draft',
        }).select('id').single();
        if (created.error) throw created.error;
        periodId = created.data.id;
      }

      const existing = await supabase.from('payroll_entries').select('id,status')
        .eq('period_id', periodId).eq('employee_id', employeeId).maybeSingle();
      if (existing.error) throw existing.error;
      if (existing.data && ['approved','paid'].includes(existing.data.status)) {
        throw new Error('Bảng lương của nhân viên này trong kỳ đã được duyệt hoặc thanh toán.');
      }

      const record = {
        period_id: periodId, employee_id: employeeId, period_start: periodStart, period_end: periodEnd,
        regular_minutes: Math.round(Number(regularHours) * 60),
        overtime_minutes: Math.round(Number(overtimeHours) * 60),
        shifts_completed: Number(shifts), units_completed: Number(units),
        bonus_amount: Number(bonus), deductions: Number(deductions),
        gross_amount: calculation.gross_amount, net_amount: calculation.net_amount,
        currency: calculation.currency, calculation_snapshot: calculation.calculation_snapshot, status: 'draft',
      };

      const saved = existing.data
        ? await supabase.from('payroll_entries').update(record).eq('id', existing.data.id).select('id').single()
        : await supabase.from('payroll_entries').insert(record).select('id').single();
      if (saved.error) throw saved.error;
      setSavedEntryId(saved.data.id);
      setMessage('Đã lưu bản nháp. Bản nháp chưa hiển thị với nhân viên.');
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Không thể lưu bản nháp.');
    } finally { setBusy(false); }
  }

  async function approveDraft() {
    if (!supabase || !savedEntryId) return;
    if (!window.confirm('Duyệt và công bố kỳ lương này cho nhân viên?')) return;
    setBusy(true); setMessage('');
    const result = await supabase.rpc('approve_payroll_entry', { p_entry_id: savedEntryId });
    setBusy(false);
    if (result.error) setMessage(result.error.message);
    else { setMessage('Đã duyệt và công bố kỳ lương.'); setSavedEntryId(''); await load(); }
  }

  if (!supabase) return <div className="setup-card"><h2>Bảng lương</h2><p>Kết nối Supabase để hiển thị và tính lương. Nhân viên chỉ xem được kỳ đã được quản lý duyệt.</p></div>;

  return (
    <section className="page-stack">
      {isManager ? (
        <section className="content-section">
          <div className="section-heading page-heading"><div><h2>Công cụ tính lương · Quản lý</h2><p>Chọn nhân viên, nhập số công đã xác minh và tính trên database.</p></div><span>MANAGER ONLY</span></div>

          <form className="add-item-form" onSubmit={(event) => void savePayRate(event)}>
            <div className="section-heading"><div><h3>Thiết lập mức lương</h3><p>Có thể chọn theo giờ, ca, sản lượng, kỳ cố định hoặc kết hợp.</p></div></div>
            <div className="form-grid">
              <label className="form-label">Nhân viên<select required value={employeeId} onChange={(event) => { setEmployeeId(event.target.value); setCalculation(null); }}><option value="">Chọn nhân viên</option>{employees.map((employee) => <option key={employee.id} value={employee.id}>{employee.display_name}{employee.employee_code ? ' · ' + employee.employee_code : ''}</option>)}</select></label>
              <label className="form-label">Kiểu trả lương<select value={payBasis} onChange={(event) => setPayBasis(event.target.value as typeof payBasis)}><option value="hourly">Theo giờ</option><option value="per_shift">Theo ca</option><option value="per_unit">Theo sản lượng / đơn vị</option><option value="fixed_period">Cố định theo kỳ</option><option value="mixed">Kết hợp nhiều cách</option></select></label>
              <label className="form-label">Đơn vị tiền tệ<input required maxLength={3} value={currency} onChange={(event) => setCurrency(event.target.value)} /></label>
              <label className="form-label">Mức theo giờ<input type="number" min="0" step="100" value={hourlyRate} onChange={(event) => setHourlyRate(event.target.value)} /></label>
              <label className="form-label">Mức theo ca<input type="number" min="0" step="100" value={shiftRate} onChange={(event) => setShiftRate(event.target.value)} /></label>
              <label className="form-label">Mức theo sản lượng<input type="number" min="0" step="100" value={unitRate} onChange={(event) => setUnitRate(event.target.value)} /></label>
              <label className="form-label">Mức cố định mỗi kỳ<input type="number" min="0" step="100" value={fixedAmount} onChange={(event) => setFixedAmount(event.target.value)} /></label>
              <label className="form-label">Hệ số tăng ca<input type="number" min="1" step="0.05" value={overtimeMultiplier} onChange={(event) => setOvertimeMultiplier(event.target.value)} /></label>
              <label className="form-label">Ngày hiệu lực<input type="date" required value={rateEffectiveFrom} onChange={(event) => setRateEffectiveFrom(event.target.value)} /></label>
            </div>
            <button className="button" type="submit" disabled={busy || !employeeId}>Lưu mức lương</button>
          </form>

          <form className="add-item-form" onSubmit={(event) => void calculate(event)}>
            <div className="form-grid">
              <label className="form-label">Nhân viên<select required value={employeeId} onChange={(event) => { setEmployeeId(event.target.value); setCalculation(null); }}><option value="">Chọn nhân viên</option>{employees.map((employee) => <option key={employee.id} value={employee.id}>{employee.display_name}{employee.employee_code ? ' · ' + employee.employee_code : ''}</option>)}</select></label>
              <label className="form-label">Từ ngày<input type="date" required value={periodStart} onChange={(event) => setPeriodStart(event.target.value)} /></label>
              <label className="form-label">Đến ngày / ngày áp dụng mức lương<input type="date" required value={periodEnd} onChange={(event) => { setPeriodEnd(event.target.value); setCalculation(null); }} /></label>
              <label className="form-label">Giờ thường<input type="number" min="0" step="0.25" value={regularHours} onChange={(event) => setRegularHours(event.target.value)} /></label>
              <label className="form-label">Giờ tăng ca<input type="number" min="0" step="0.25" value={overtimeHours} onChange={(event) => setOvertimeHours(event.target.value)} /></label>
              <label className="form-label">Số ca hoàn thành<input type="number" min="0" step="0.5" value={shifts} onChange={(event) => setShifts(event.target.value)} /></label>
              <label className="form-label">Sản lượng / đơn vị<input type="number" min="0" step="0.01" value={units} onChange={(event) => setUnits(event.target.value)} /></label>
              <label className="form-label">Thưởng<input type="number" min="0" step="1000" value={bonus} onChange={(event) => setBonus(event.target.value)} /></label>
              <label className="form-label">Khấu trừ<input type="number" min="0" step="1000" value={deductions} onChange={(event) => setDeductions(event.target.value)} /></label>
            </div>
            <div className="attendance-actions">
              <button className="button button-primary" type="submit" disabled={busy || !employeeId}>Tính thử</button>
              <button className="button" type="button" disabled={busy || !calculation} onClick={() => void saveDraft()}>Lưu bản nháp</button>
              <button className="button button-muted" type="button" disabled={busy || !savedEntryId} onClick={() => void approveDraft()}>Duyệt & công bố</button>
            </div>
          </form>
          {calculation ? <div className="calculation-result"><div><small>TỔNG THU NHẬP</small><strong>{Number(calculation.gross_amount).toLocaleString('vi-VN')} {calculation.currency}</strong></div><div><small>THỰC NHẬN DỰ KIẾN</small><strong>{Number(calculation.net_amount).toLocaleString('vi-VN')} {calculation.currency}</strong></div></div> : null}
          {message ? <p className="form-message" role="status">{message}</p> : null}
        </section>
      ) : null}

      <section className="page-stack">
        <div className="section-heading page-heading"><div><h2>{isManager ? 'Bảng lương toàn đội' : 'Bảng lương của tôi'}</h2><p>{isManager ? 'Bản nháp chỉ quản lý nhìn thấy; nhân viên chỉ xem kỳ đã duyệt hoặc thanh toán.' : 'Hiển thị các kỳ đã duyệt hoặc đã thanh toán.'}</p></div><span>{entries.length} kỳ</span></div>
        {entries.length === 0 ? <div className="empty-state">Chưa có kỳ lương được công bố.</div> : (
          <div className="payroll-list">{entries.map((entry) => <article className="payroll-card" key={entry.id}>
            <div><small>{entry.employees?.display_name || 'KỲ LƯƠNG'}</small><strong>{entry.period_start} → {entry.period_end}</strong><span>{entry.status}</span></div>
            <div><small>GIỜ LÀM</small><strong>{(entry.regular_minutes / 60).toFixed(1)}h</strong><span>OT {(entry.overtime_minutes / 60).toFixed(1)}h</span></div>
            <div><small>THỰC NHẬN</small><strong>{Number(entry.net_amount).toLocaleString('vi-VN')} {entry.currency}</strong><span>Khấu trừ {Number(entry.deductions).toLocaleString('vi-VN')}</span></div>
          </article>)}</div>
        )}
      </section>
    </section>
  );
}