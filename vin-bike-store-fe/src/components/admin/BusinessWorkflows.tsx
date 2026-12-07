"use client";

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { adminFetch } from '@/lib/api';

type Order = { id: number; code: string; status: string; customerName: string; phone: string; address: string; totalAmount: string; createdAt: string; account?: { name: string; email: string }; items: { motorcycleName: string; colorName: string; quantity: number; lineTotal: string }[] };
type Appointment = { id: number; name: string; phone: string; type: string; scheduledAt: string; status: string; staffNote: string | null; motorcycle?: { name: string } | null };
type Account = { id: number; name: string; email: string; phone: string | null; role: 'CUSTOMER' | 'STAFF' | 'ADMIN'; isActive: boolean; createdAt: string };
type AccountAudit = { id: number; action: string; targetId: string; details: Record<string, unknown> | null; createdAt: string; actor: { name: string; email: string } };
const statusName: Record<string, string> = { PENDING_CONFIRMATION: 'Chờ xác nhận', CONFIRMED: 'Đã xác nhận', SHIPPING: 'Đang giao', COMPLETED: 'Hoàn tất', CANCELLED: 'Đã hủy', NEW: 'Mới', CONTACTED: 'Đã liên hệ', CLOSED: 'Đã đóng' };
const money = (value: number | string) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(Number(value));
async function errorFrom(response: Response) { const body = await response.json().catch(() => ({})) as { message?: string | string[] }; return Array.isArray(body.message) ? body.message.join(', ') : body.message || 'Yêu cầu chưa hoàn tất.'; }

export function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]); const [filter, setFilter] = useState(''); const [error, setError] = useState('');
  const load = useCallback(async () => { const response = await adminFetch(`/admin/orders${filter ? `?status=${filter}` : ''}`); if (response.ok) setOrders(await response.json() as Order[]); else setError(await errorFrom(response)); }, [filter]);
  // This effect starts a network request; state updates happen after its response.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, [load]);
  const transition = async (id: number, status: string) => { const response = await adminFetch(`/admin/orders/${id}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) }); if (!response.ok) setError(await errorFrom(response)); else setError(''); await load(); };
  return <div><p className="text-xs font-black uppercase tracking-wider text-vf-blue">Vận hành</p><h1 className="mt-2 text-3xl font-black">Đơn hàng</h1><label className="mt-5 inline-flex items-center gap-3 text-sm font-bold">Lọc trạng thái<select value={filter} onChange={(e) => setFilter(e.target.value)} className="h-10 rounded-xl border border-slate-300 bg-white px-3"><option value="">Tất cả</option>{Object.entries(statusName).filter(([key]) => key.includes('_') || ['NEW','CONTACTED','CLOSED'].includes(key)).map(([key,label]) => key.includes('_') && <option key={key} value={key}>{label}</option>)}</select></label>{error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
    <div className="mt-5 space-y-3">{orders.map((order) => <article key={order.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-extrabold">{order.code}</h2><p className="mt-1 text-sm text-slate-600">{order.customerName} · {order.phone} · {order.account?.email}</p><p className="mt-1 text-sm text-slate-500">{order.address}</p><p className="mt-2 text-xs text-slate-500">{new Date(order.createdAt).toLocaleString('vi-VN')} · {statusName[order.status] || order.status}</p></div><strong>{money(order.totalAmount)}</strong></div><p className="mt-3 text-sm text-slate-700">{order.items.map((item) => `${item.motorcycleName} ${item.colorName} × ${item.quantity} (${money(item.lineTotal)})`).join(' · ')}</p><div className="mt-3 flex flex-wrap gap-2">{(order.status === 'PENDING_CONFIRMATION' ? [['CONFIRMED','Xác nhận'],['CANCELLED','Hủy']] : order.status === 'CONFIRMED' ? [['SHIPPING','Bắt đầu giao'],['CANCELLED','Hủy']] : order.status === 'SHIPPING' ? [['COMPLETED','Hoàn tất']] : []).map(([status,label]) => <button key={status} onClick={() => void transition(order.id, status)} className={`min-h-9 rounded-lg px-3 text-sm font-bold ${status === 'CANCELLED' ? 'border border-rose-200 text-rose-700' : 'bg-blue-50 text-vf-blue'}`}>{label}</button>)}</div></article>)}</div>{!orders.length && !error && <p className="mt-6 rounded-xl bg-white p-5 text-slate-600">Chưa có đơn hàng.</p>}
  </div>;
}

export function AdminAppointments() {
  const [items, setItems] = useState<Appointment[]>([]); const [filter, setFilter] = useState(''); const [error, setError] = useState('');
  const load = useCallback(async () => { const response = await adminFetch(`/admin/appointments${filter ? `?status=${filter}` : ''}`); if (response.ok) setItems(await response.json() as Appointment[]); else setError(await errorFrom(response)); }, [filter]);
  // This effect starts a network request; state updates happen after its response.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, [load]);
  const update = async (item: Appointment, status: string) => { const staffNote = window.prompt('Ghi chú chăm sóc', item.staffNote || ''); if (staffNote === null) return; const response = await adminFetch(`/admin/appointments/${item.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status, staffNote }) }); if (!response.ok) setError(await errorFrom(response)); else setError(''); await load(); };
  return <div><p className="text-xs font-black uppercase tracking-wider text-vf-blue">Chăm sóc khách hàng</p><h1 className="mt-2 text-3xl font-black">Tư vấn và lái thử</h1><label className="mt-5 inline-flex items-center gap-3 text-sm font-bold">Lọc<select value={filter} onChange={(e) => setFilter(e.target.value)} className="h-10 rounded-xl border border-slate-300 bg-white px-3"><option value="">Tất cả</option><option value="NEW">Mới</option><option value="CONTACTED">Đã liên hệ</option><option value="CLOSED">Đã đóng</option></select></label>{error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}<div className="mt-5 space-y-3">{items.map((item) => <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-4"><div className="flex flex-wrap justify-between gap-3"><div><h2 className="font-extrabold">{item.name} · {item.phone}</h2><p className="mt-1 text-sm text-slate-600">{item.type === 'TEST_RIDE' ? 'Lái thử' : 'Tư vấn'} · {item.motorcycle?.name || 'Không rõ dòng xe'}</p><p className="mt-1 text-sm text-slate-500">{new Date(item.scheduledAt).toLocaleString('vi-VN')} · {statusName[item.status]}</p>{item.staffNote && <p className="mt-2 text-sm">Ghi chú: {item.staffNote}</p>}</div><div className="flex gap-2"><button onClick={() => void update(item, 'CONTACTED')} disabled={item.status === 'CLOSED'} className="min-h-9 rounded-lg bg-blue-50 px-3 text-sm font-bold text-vf-blue">Đã liên hệ</button><button onClick={() => void update(item, 'CLOSED')} disabled={item.status === 'CLOSED'} className="min-h-9 rounded-lg border border-slate-200 px-3 text-sm font-bold">Đóng</button></div></div></article>)}</div></div>;
}

export function AdminAccounts() {
  const [items, setItems] = useState<Account[]>([]); const [audit, setAudit] = useState<AccountAudit[]>([]); const [form, setForm] = useState({ email: '', name: '', password: '' }); const [message, setMessage] = useState(''); const [auditError, setAuditError] = useState('');
  const load = useCallback(async () => {
    const [accountsResponse, auditResponse] = await Promise.all([
      adminFetch('/admin/accounts'),
      adminFetch('/admin/accounts/audit?limit=50'),
    ]);
    if (accountsResponse.ok) { const body = await accountsResponse.json() as { data: Account[] }; setItems(body.data); }
    else setMessage(await errorFrom(accountsResponse));
    if (auditResponse.ok) { const body = await auditResponse.json() as { data: AccountAudit[] }; setAudit(body.data); setAuditError(''); }
    else setAuditError(await errorFrom(auditResponse));
  }, []);
  // This effect starts a network request; state updates happen after its response.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, [load]);
  const createStaff = async (event: FormEvent) => { event.preventDefault(); const response = await adminFetch('/admin/accounts/staff', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) }); if (!response.ok) setMessage(await errorFrom(response)); else { setMessage('Đã tạo tài khoản nhân viên.'); setForm({ email: '', name: '', password: '' }); await load(); } };
  const toggle = async (item: Account) => { const response = await adminFetch(`/admin/accounts/${item.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ isActive: !item.isActive }) }); if (!response.ok) setMessage(await errorFrom(response)); else setMessage('Đã lưu trạng thái tài khoản và vô hiệu hóa phiên cũ.'); await load(); };
  const updateRole = async (item: Account, role: Account['role']) => {
    const response = await adminFetch(`/admin/accounts/${item.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role }) });
    if (!response.ok) setMessage(await errorFrom(response));
    else setMessage(`Đã đổi vai trò của ${item.email}; các phiên đăng nhập cũ đã hết hiệu lực.`);
    await load();
  };
  const roleLabel: Record<Account['role'], string> = { CUSTOMER: 'Khách hàng', STAFF: 'Nhân viên', ADMIN: 'Quản trị' };
  return <div>
    <p className="text-xs font-black uppercase tracking-wider text-vf-blue">Quản trị</p>
    <h1 className="mt-2 text-3xl font-black">Tài khoản và phân quyền</h1>
    {message && <p role="status" className="mt-4 rounded-xl bg-blue-50 p-3 text-sm text-blue-900">{message}</p>}
    <form onSubmit={createStaff} className="mt-5 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-[1fr_1fr_1fr_auto]">
      <input type="email" required placeholder="Email nhân viên" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="h-11 rounded-lg border border-slate-300 px-3" />
      <input required maxLength={120} placeholder="Họ tên" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="h-11 rounded-lg border border-slate-300 px-3" />
      <input type="password" required minLength={8} maxLength={100} placeholder="Mật khẩu tạm (8+ ký tự)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="h-11 rounded-lg border border-slate-300 px-3" />
      <button className="min-h-11 rounded-lg bg-vf-blue px-4 font-bold text-white">Tạo nhân viên</button>
    </form>
    <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <table className="w-full min-w-[820px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="p-3">Tài khoản</th><th className="p-3">Vai trò</th><th className="p-3">Tạo lúc</th><th className="p-3">Trạng thái</th><th className="p-3">Thao tác</th></tr></thead>
        <tbody>{items.map((item) => <tr key={item.id} className="border-t border-slate-100">
          <td className="p-3"><strong>{item.name}</strong><br /><span className="text-slate-500">{item.email}</span></td>
          <td className="p-3"><label className="sr-only" htmlFor={`role-${item.id}`}>Vai trò của {item.email}</label><select id={`role-${item.id}`} value={item.role} onChange={(event) => void updateRole(item, event.target.value as Account['role'])} className="h-9 rounded-lg border border-slate-300 bg-white px-2">{Object.entries(roleLabel).map(([role, label]) => <option key={role} value={role}>{label}</option>)}</select></td>
          <td className="p-3">{new Date(item.createdAt).toLocaleString('vi-VN')}</td>
          <td className="p-3">{item.isActive ? 'Đang hoạt động' : 'Đã khóa'}</td>
          <td className="p-3"><button onClick={() => void toggle(item)} className="rounded-lg border border-slate-200 px-3 py-2 font-bold">{item.isActive ? 'Khóa' : 'Mở khóa'}</button></td>
        </tr>)}</tbody>
      </table>
    </div>
    <section className="mt-8">
      <h2 className="text-xl font-black">Nhật ký phân quyền</h2>
      <p className="mt-1 text-sm text-slate-600">50 thay đổi tài khoản gần nhất; phiên đăng nhập cũ bị thu hồi khi đổi vai trò hoặc trạng thái.</p>
      {auditError && <p role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{auditError}</p>}
      <div className="mt-3 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="p-3">Thời gian</th><th className="p-3">Người thao tác</th><th className="p-3">Sự kiện</th><th className="p-3">Tài khoản đích</th><th className="p-3">Chi tiết</th></tr></thead>
          <tbody>{audit.map((entry) => <tr key={entry.id} className="border-t border-slate-100"><td className="p-3">{new Date(entry.createdAt).toLocaleString('vi-VN')}</td><td className="p-3">{entry.actor.name}<br /><span className="text-xs text-slate-500">{entry.actor.email}</span></td><td className="p-3">{entry.action}</td><td className="p-3">#{entry.targetId}</td><td className="max-w-sm whitespace-normal p-3 text-xs text-slate-600">{entry.details ? JSON.stringify(entry.details) : '—'}</td></tr>)}</tbody>
        </table>
        {!audit.length && !auditError && <p className="p-4 text-sm text-slate-500">Chưa có thay đổi tài khoản được ghi nhận.</p>}
      </div>
    </section>
  </div>;
}

export function AdminReports() {
  const [from, setFrom] = useState(new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' })); const [to, setTo] = useState(new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }));
  const [result, setResult] = useState<{ totals: { validOrderCount: number; validOrderValue: string; successfulDeposits: string }; orders: { code: string; status: string; totalAmount: string; successfulDeposit: string; createdAt: string }[] } | null>(null); const [error, setError] = useState('');
  const load = async () => { setError(''); const params = new URLSearchParams({ from, to }); const response = await adminFetch(`/admin/reports/sales?${params}`); if (!response.ok) { setError(await errorFrom(response)); return; } setResult(await response.json()); };
  const exportCsv = async () => { const response = await adminFetch(`/admin/reports/sales.csv?${new URLSearchParams({ from, to })}`); if (!response.ok) { setError(await errorFrom(response)); return; } const url = URL.createObjectURL(await response.blob()); const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'vin-store-sales.csv'; anchor.click(); URL.revokeObjectURL(url); };
  return <div><p className="text-xs font-black uppercase tracking-wider text-vf-blue">Đối soát</p><h1 className="mt-2 text-3xl font-black">Báo cáo doanh thu</h1><p className="mt-2 text-sm text-slate-600">Khoảng ngày tính theo giờ Việt Nam (UTC+7). Đơn hủy không được tính vào giá trị đơn.</p><div className="mt-5 flex flex-wrap items-end gap-3 rounded-2xl border border-slate-200 bg-white p-4"><label className="text-sm font-bold">Từ ngày<input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="mt-1 block h-10 rounded-lg border border-slate-300 px-2" /></label><label className="text-sm font-bold">Đến ngày<input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="mt-1 block h-10 rounded-lg border border-slate-300 px-2" /></label><button onClick={() => void load()} className="min-h-10 rounded-lg bg-vf-blue px-4 font-bold text-white">Xem báo cáo</button><button onClick={() => void exportCsv()} className="min-h-10 rounded-lg border border-slate-300 px-4 font-bold">Tải CSV</button></div>{error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-rose-700">{error}</p>}{result && <><div className="mt-5 grid gap-3 sm:grid-cols-3"><article className="rounded-2xl bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Đơn hợp lệ</p><p className="mt-2 text-2xl font-black">{result.totals.validOrderCount}</p></article><article className="rounded-2xl bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Giá trị đơn (không gồm hủy)</p><p className="mt-2 text-xl font-black">{money(result.totals.validOrderValue)}</p></article><article className="rounded-2xl bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Cọc thành công</p><p className="mt-2 text-xl font-black">{money(result.totals.successfulDeposits)}</p></article></div><div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white"><table className="w-full min-w-[700px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="p-3">Mã đơn</th><th className="p-3">Thời gian</th><th className="p-3">Trạng thái</th><th className="p-3">Giá trị</th><th className="p-3">Cọc thành công</th></tr></thead><tbody>{result.orders.map((order) => <tr key={order.code} className="border-t border-slate-100"><td className="p-3 font-bold">{order.code}</td><td className="p-3">{new Date(order.createdAt).toLocaleString('vi-VN')}</td><td className="p-3">{statusName[order.status] || order.status}</td><td className="p-3">{money(order.totalAmount)}</td><td className="p-3">{money(order.successfulDeposit)}</td></tr>)}</tbody></table></div></>}</div>;
}
