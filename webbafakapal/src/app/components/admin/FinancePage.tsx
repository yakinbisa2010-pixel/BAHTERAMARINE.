import { useState, useEffect } from 'react';
import { store, uid, today, formatRp } from '../../lib/store';
import type { Pengeluaran, WorkOrder } from '../../lib/types';
import { Plus, Trash2, X, TrendingUp, TrendingDown, DollarSign, PieChart as PieIcon } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, Legend
} from 'recharts';

const KATEGORI_PENGELUARAN = [
  'Suku Cadang', 'Operasional', 'Peralatan Kerja', 'Listrik', 'Air',
  'Gaji & Honor', 'Transportasi', 'Marketing', 'Lainnya'
];

const CHART_COLORS = ['#0A2547', '#1565C0', '#0288D1', '#26C6DA', '#00ACC1', '#00838F', '#006064', '#1B5E20'];

export default function FinancePage() {
  const [orders, setOrders] = useState<WorkOrder[]>([]);
  const [pengeluaran, setPengeluaran] = useState<Pengeluaran[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ tanggal: today(), kategori: '', deskripsi: '', jumlah: '' });
  const [filterFrom, setFilterFrom] = useState(today());
  const [filterTo, setFilterTo] = useState(today());
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  useEffect(() => {
    setOrders(store.getWorkOrders());
    setPengeluaran(store.getPengeluaran());
  }, []);

  const filteredOrders = orders.filter(o => o.tanggal >= filterFrom && o.tanggal <= filterTo && o.statusPembayaran === 'lunas');
  const filteredPengeluaran = pengeluaran.filter(p => p.tanggal >= filterFrom && p.tanggal <= filterTo);

  const totalIncome = filteredOrders.reduce((s, o) => s + o.total, 0);
  const totalExpense = filteredPengeluaran.reduce((s, p) => s + p.jumlah, 0);
  const profit = totalIncome - totalExpense;

  const savePengeluaran = () => {
    if (!form.kategori || !form.deskripsi || !form.jumlah) return;
    const updated = [...pengeluaran, { id: uid(), ...form, jumlah: parseInt(form.jumlah) }];
    store.savePengeluaran(updated);
    setPengeluaran(updated);
    setShowForm(false);
    setForm({ tanggal: today(), kategori: '', deskripsi: '', jumlah: '' });
  };

  const delPengeluaran = (id: string) => {
    const updated = pengeluaran.filter(p => p.id !== id);
    store.savePengeluaran(updated);
    setPengeluaran(updated);
    setDeleteConfirm(null);
  };

  // Last 7 days chart
  const chartData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const ds = d.toISOString().split('T')[0];
    const dayIncome = orders.filter(o => o.tanggal === ds && o.statusPembayaran === 'lunas').reduce((s, o) => s + o.total, 0);
    const dayExpense = pengeluaran.filter(p => p.tanggal === ds).reduce((s, p) => s + p.jumlah, 0);
    return {
      day: d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric' }),
      Pemasukan: Math.round(dayIncome / 1000),
      Pengeluaran: Math.round(dayExpense / 1000),
    };
  });

  // Expense by category (pie)
  const expByCategory = KATEGORI_PENGELUARAN.map(k => ({
    name: k,
    value: filteredPengeluaran.filter(p => p.kategori === k).reduce((s, p) => s + p.jumlah, 0),
  })).filter(c => c.value > 0);

  // Income by payment method
  const incByMethod = ['qris', 'bca', 'bri', 'tunai'].map(m => ({
    name: m.toUpperCase(),
    value: filteredOrders.filter(o => o.metodePembayaran === m).reduce((s, o) => s + o.total, 0),
  })).filter(m => m.value > 0);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-gray-900" style={{fontSize: '1.4rem', fontWeight: 700}}>Laporan Keuangan</h1>
        <p className="text-gray-500 text-sm">Pemasukan, pengeluaran, laba/rugi, dan analisis keuangan</p>
      </div>

      {/* Date filter */}
      <div className="flex flex-wrap items-center gap-3 mb-6 bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div>
          <label className="block text-xs text-gray-500 mb-1">Dari Tanggal</label>
          <input type="date" value={filterFrom} onChange={e => setFilterFrom(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Sampai Tanggal</label>
          <input type="date" value={filterTo} onChange={e => setFilterTo(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <button
          onClick={() => { setFilterFrom(today()); setFilterTo(today()); }}
          className="mt-5 px-3 py-2 text-xs bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition"
        >Hari Ini</button>
        <button
          onClick={() => {
            const d = new Date();
            setFilterFrom(new Date(d.getFullYear(), d.getMonth(), 1).toISOString().split('T')[0]);
            setFilterTo(new Date(d.getFullYear(), d.getMonth() + 1, 0).toISOString().split('T')[0]);
          }}
          className="mt-5 px-3 py-2 text-xs bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition"
        >Bulan Ini</button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Pemasukan', val: formatRp(totalIncome), icon: TrendingUp, color: 'text-green-700', bg: 'bg-green-50', iconBg: 'bg-green-500', sub: `${filteredOrders.length} transaksi lunas` },
          { label: 'Total Pengeluaran', val: formatRp(totalExpense), icon: TrendingDown, color: 'text-red-600', bg: 'bg-red-50', iconBg: 'bg-red-500', sub: `${filteredPengeluaran.length} item` },
          { label: profit >= 0 ? 'Total Laba' : 'Total Rugi', val: formatRp(Math.abs(profit)), icon: DollarSign, color: profit >= 0 ? 'text-blue-700' : 'text-orange-700', bg: profit >= 0 ? 'bg-blue-50' : 'bg-orange-50', iconBg: profit >= 0 ? 'bg-blue-500' : 'bg-orange-500', sub: profit >= 0 ? 'Surplus periode ini' : 'Defisit periode ini' },
          { label: 'Margin Keuntungan', val: totalIncome > 0 ? `${Math.round((profit / totalIncome) * 100)}%` : '0%', icon: PieIcon, color: 'text-purple-700', bg: 'bg-purple-50', iconBg: 'bg-purple-500', sub: 'Dari total pemasukan' },
        ].map(s => (
          <div key={s.label} className={`${s.bg} rounded-xl p-4 shadow-sm border border-white`}>
            <div className="flex items-start justify-between mb-2">
              <p className="text-xs text-gray-500 leading-tight">{s.label}</p>
              <div className={`${s.iconBg} p-1.5 rounded-lg`}><s.icon size={16} className="text-white" /></div>
            </div>
            <p className={`font-bold ${s.color}`} style={{fontSize: '1.1rem'}}>{s.val}</p>
            <p className="text-xs text-gray-400 mt-1">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Profit/Loss banner */}
      <div className={`rounded-xl p-5 mb-6 border ${profit >= 0 ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-gray-700">Hasil Akhir Periode {filterFrom} – {filterTo}</p>
            <div className={`flex items-center gap-2 mt-1 ${profit >= 0 ? 'text-green-700' : 'text-red-700'}`}>
              {profit >= 0 ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
              <span style={{fontSize: '1.5rem', fontWeight: 700}}>{profit >= 0 ? 'LABA' : 'RUGI'} {formatRp(Math.abs(profit))}</span>
            </div>
          </div>
          <div className="text-right text-sm text-gray-500">
            <div>Pemasukan: <span className="text-green-700 font-semibold">{formatRp(totalIncome)}</span></div>
            <div>Pengeluaran: <span className="text-red-600 font-semibold">{formatRp(totalExpense)}</span></div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-900 mb-4" style={{fontSize: '0.95rem'}}>Pemasukan vs Pengeluaran (7 Hari) – dalam Rp ribu</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} tickFormatter={v => `${v}k`} />
              <Tooltip formatter={(val, name) => [formatRp(Number(val) * 1000), name]} />
              <Legend />
              <Bar dataKey="Pemasukan" fill="#22c55e" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Pengeluaran" fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-900 mb-4" style={{fontSize: '0.95rem'}}>Pengeluaran per Kategori</h3>
          {expByCategory.length === 0 ? (
            <div className="h-40 flex items-center justify-center text-gray-300 text-sm">Tidak ada data</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={expByCategory} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false} style={{fontSize: 10}}>
                  {expByCategory.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(val) => [formatRp(Number(val)), 'Pengeluaran']} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Pengeluaran section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-6">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">Data Pengeluaran</h3>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-red-500 text-white px-3 py-2 rounded-xl hover:bg-red-600 transition text-xs font-semibold"
          >
            <Plus size={15} /> Tambah Pengeluaran
          </button>
        </div>

        {showForm && (
          <div className="border-b border-gray-100 bg-gray-50 p-5">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Tanggal</label>
                <input type="date" value={form.tanggal} onChange={e => setForm({ ...form, tanggal: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Kategori *</label>
                <select value={form.kategori} onChange={e => setForm({ ...form, kategori: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Pilih</option>
                  {KATEGORI_PENGELUARAN.map(k => <option key={k} value={k}>{k}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Deskripsi *</label>
                <input value={form.deskripsi} onChange={e => setForm({ ...form, deskripsi: e.target.value })}
                  placeholder="Keterangan pengeluaran"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Jumlah (Rp) *</label>
                <input type="number" min={0} value={form.jumlah} onChange={e => setForm({ ...form, jumlah: e.target.value })}
                  placeholder="Nominal"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
            <div className="flex gap-2 mt-3 justify-end">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-100 transition text-sm">Batal</button>
              <button onClick={savePengeluaran} className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition text-sm font-semibold">Simpan</button>
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          {filteredPengeluaran.length === 0 ? (
            <div className="py-12 text-center text-gray-400 text-sm">Tidak ada data pengeluaran pada periode ini</div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  {['Tanggal', 'Kategori', 'Deskripsi', 'Jumlah', ''].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredPengeluaran.map(p => (
                  <tr key={p.id} className="border-t border-gray-50 hover:bg-gray-50 transition">
                    <td className="px-4 py-3 text-sm text-gray-600">{new Date(p.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                    <td className="px-4 py-3">
                      <span className="bg-red-50 text-red-700 text-xs px-2 py-1 rounded-full font-medium">{p.kategori}</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">{p.deskripsi}</td>
                    <td className="px-4 py-3 text-sm font-semibold text-red-600">{formatRp(p.jumlah)}</td>
                    <td className="px-4 py-3">
                      {deleteConfirm === p.id ? (
                        <div className="flex gap-1">
                          <button onClick={() => delPengeluaran(p.id)} className="text-xs bg-red-500 text-white px-2 py-1 rounded-lg">Hapus</button>
                          <button onClick={() => setDeleteConfirm(null)} className="text-xs border text-gray-500 px-2 py-1 rounded-lg">Batal</button>
                        </div>
                      ) : (
                        <button onClick={() => setDeleteConfirm(p.id)} className="text-red-400 hover:text-red-600 p-1.5 hover:bg-red-50 rounded-lg">
                          <Trash2 size={14} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                <tr className="bg-red-50 border-t-2 border-red-200">
                  <td colSpan={3} className="px-4 py-3 text-sm font-bold text-gray-700">TOTAL PENGELUARAN</td>
                  <td colSpan={2} className="px-4 py-3 text-sm font-bold text-red-700">{formatRp(filteredPengeluaran.reduce((s, p) => s + p.jumlah, 0))}</td>
                </tr>
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Income details */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between">
          <h3 className="font-semibold text-gray-900">Detail Pemasukan (Transaksi Lunas)</h3>
          <div className="flex gap-2">
            {incByMethod.map((m, i) => (
              <span key={m.name} className="text-xs px-2 py-1 rounded-full text-white font-semibold" style={{ background: CHART_COLORS[i] }}>
                {m.name}: {formatRp(m.value)}
              </span>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          {filteredOrders.length === 0 ? (
            <div className="py-12 text-center text-gray-400 text-sm">Tidak ada pemasukan pada periode ini</div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  {['Tanggal', 'Invoice', 'Pelanggan', 'Kapal', 'Pembayaran', 'Total'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map(o => (
                  <tr key={o.id} className="border-t border-gray-50 hover:bg-gray-50 transition">
                    <td className="px-4 py-3 text-xs text-gray-500">{new Date(o.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</td>
                    <td className="px-4 py-3 text-xs font-mono text-gray-600">{o.nomorInvoice}</td>
                    <td className="px-4 py-3 text-sm text-gray-800">{o.namaCustomer}</td>
                    <td className="px-4 py-3 text-xs text-gray-500">{o.namaKapal}</td>
                    <td className="px-4 py-3">
                      <span className="bg-green-50 text-green-700 text-xs px-2 py-1 rounded-full uppercase font-medium">{o.metodePembayaran}</span>
                    </td>
                    <td className="px-4 py-3 text-sm font-bold text-green-700">{formatRp(o.total)}</td>
                  </tr>
                ))}
                <tr className="bg-green-50 border-t-2 border-green-200">
                  <td colSpan={5} className="px-4 py-3 text-sm font-bold text-gray-700">TOTAL PEMASUKAN</td>
                  <td className="px-4 py-3 text-sm font-bold text-green-700">{formatRp(totalIncome)}</td>
                </tr>
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
