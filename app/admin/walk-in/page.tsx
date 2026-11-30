'use client';

// Admin: Recharge Zone walk-in check-ins — per-day counts, full list, CSV.
import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { apiCall } from '@/lib/api';

const PROGRAMS = [
  { code: 'recharge-zone', label: 'Recharge Zone' },
  { code: 'recharge-zone-test', label: 'Recharge Zone (TEST)' },
  { code: 'art-therapy', label: 'Art Therapy Stall' },
  { code: 'art-therapy-test', label: 'Art Therapy Stall (TEST)' },
];

export default function WalkInAdminPage() {
  const [code, setCode] = useState('recharge-zone');
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true); setError('');
    try {
      const r = await apiCall(`/walk-in/${code}/check-ins`);
      setData(r.data);
    } catch (e: any) {
      setError(e.message || 'Could not load');
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [code]);

  const downloadCsv = () => {
    if (!data) return;
    const esc = (v: any) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const lines = [['Date', 'Checked in at (IST)', 'Email', 'Name', 'Has Flourishing Hub account'].join(',')]
      .concat(data.items.map((r: any) => [r.visitDate, r.checkedInAtIst, r.email, r.name, r.hasAccount ? 'Yes' : 'No'].map(esc).join(',')));
    const blob = new Blob([lines.join('\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${code}-check-ins.csv`;
    a.click();
  };

  return (
    <DashboardLayout>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold text-white">Walk-in check-ins</h1>
          <select value={code} onChange={(e) => setCode(e.target.value)} className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white">
            {PROGRAMS.map((p) => <option key={p.code} value={p.code} className="bg-[#111]">{p.label}</option>)}
          </select>
          <button onClick={load} className="px-3 py-1.5 rounded-lg text-sm bg-white/10 text-white">Refresh</button>
          <button onClick={downloadCsv} disabled={!data?.items?.length} className="px-3 py-1.5 rounded-lg text-sm bg-primary/20 text-primary disabled:opacity-40">Download CSV</button>
        </div>
        <p className="text-sm text-white/50">QR link: <span className="text-white/80">{typeof window !== 'undefined' ? window.location.origin : ''}/walk-in/{code}</span></p>

        {loading && <p className="text-white/60 text-sm">Loading…</p>}
        {error && <p className="text-red-400 text-sm">{error}</p>}

        {data && (
          <>
            <div className="flex flex-wrap gap-3">
              <div className="rounded-xl bg-white/5 px-4 py-3"><div className="text-xs text-white/50">Total check-ins</div><div className="text-2xl font-bold text-white">{data.total}</div></div>
              <div className="rounded-xl bg-white/5 px-4 py-3"><div className="text-xs text-white/50">Unique students</div><div className="text-2xl font-bold text-white">{data.uniqueStudents}</div></div>
              {Object.entries(data.perDay).map(([d, n]: any) => (
                <div key={d} className="rounded-xl bg-white/5 px-4 py-3"><div className="text-xs text-white/50">{d}</div><div className="text-2xl font-bold text-white">{n}</div></div>
              ))}
            </div>
            <div className="overflow-x-auto rounded-xl border border-white/10">
              <table className="w-full text-sm text-white/80">
                <thead className="bg-white/5 text-white/60"><tr><th className="text-left p-2">#</th><th className="text-left p-2">Date</th><th className="text-left p-2">Time (IST)</th><th className="text-left p-2">Email</th><th className="text-left p-2">Name</th><th className="text-left p-2">Account</th></tr></thead>
                <tbody>
                  {data.items.map((r: any, i: number) => (
                    <tr key={i} className="border-t border-white/5"><td className="p-2">{i + 1}</td><td className="p-2">{r.visitDate}</td><td className="p-2">{r.checkedInAtIst.slice(11)}</td><td className="p-2 break-all">{r.email}</td><td className="p-2">{r.name}</td><td className="p-2">{r.hasAccount ? 'Yes' : 'No'}</td></tr>
                  ))}
                  {!data.items.length && <tr><td colSpan={6} className="p-4 text-center text-white/40">No check-ins yet</td></tr>}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
