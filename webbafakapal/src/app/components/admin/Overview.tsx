import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { store, formatRp, today } from '../../lib/store';
import type { WorkOrder } from '../../lib/types';
import { TrendingUp, TrendingDown, Users, ClipboardList, AlertTriangle, DollarSign, CheckCircle, Clock, ArrowRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export default function Overview() {
  const [orders, setOrders] = useState<WorkOrder[]>([]);
  const [staffCount, setStaffCount] = useState(0);
  const [custCount, setCustCount] = useState(0);
  const [damagedCount, setDamagedCount] = useState(0);
  const [expenses, setExpenses] = useState(0);

  useEffect(() => {
    const wo = store.getWorkOrders();
    const staff = store.getStaff();
    const custs = store.getCustomers();
    const damaged = store.getAlatRusak();
    const peng = store.getPengeluaran();
    setOrders(wo);
    setStaffCount(staff.filter(s => s.status === 'aktif').length);
    setCustCount(custs.length);
    setDamagedCount(damaged.filter(d => d.statusPerbaikan !== 'selesai').length);
    const todayPeng = peng.filter(p => p.tanggal === today());
    setExpenses(todayPeng.reduce((s, p) => s + p.jumlah, 0));
  }, []);

  const T = today();
  const todayOrders = orders.filter(o => o.tanggal === T);
  const income = todayOrders.filter(o => o.statusPembayaran === 'lunas').reduce((s, o) => s + o.total, 0);
  const profit = income - expenses;
  const pendingOrders = todayOrders.filter(o => o.statusPembayaran === 'pending');

  // Chart: last 7 days orders count
  const chartData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const ds = d.toISOString().split('T')[0];
    const dayOrders = orders.filter(o => o.tanggal === ds);
    return {
      day: d.toLocaleDateString('id-ID', { weekday: 'short' }),
      income: dayOrders.filter(o => o.statusPembayaran === 'lunas').reduce((s, o) => s + o.total, 0) / 1000000,
      orders: dayOrders.length,
    };
  });

  const statCards = [
    { label: 'Pendapatan Hari Ini', val: formatRp(income), icon: DollarSign, color: 'bg-green-50 text-green-700', iconBg: 'bg-green-500', trend: income > 0, sub: `${todayOrders.filter(o => o.statusPembayaran === 'lunas').length} transaksi lunas` },
    { label: 'Pengeluaran Hari Ini', val: formatRp(expenses), icon: TrendingDown, color: 'bg-red-50 text-red-700', iconBg: 'bg-red-500', trend: false, sub: 'Biaya operasional & suku cadang' },
    { label: 'Laba / Rugi', val: formatRp(Math.abs(profit)), icon: profit >= 0 ? TrendingUp : TrendingDown, color: profit >= 0 ? 'bg-blue-50 text-blue-700' : 'bg-orange-50 text-orange-700', iconBg: profit >= 0 ? 'bg-blue-500' : 'bg-orange-500', trend: profit >= 0, sub: profit >= 0 ? 'Surplus hari ini' : 'Defisit hari ini' },
    { label: 'Pesanan Pending', val: String(pendingOrders.length), icon: Clock, color: 'bg-yellow-50 text-yellow-700', iconBg: 'bg-yellow-500', trend: false, sub: 'Menunggu pembayaran' },
    { label: 'Petugas Aktif', val: String(staffCount), icon: Users, color: 'bg-purple-50 text-purple-700', iconBg: 'bg-purple-500', trend: true, sub: 'Teknisi tersedia' },
    { label: 'Total Pelanggan', val: String(custCount), icon: ClipboardList, color: 'bg-teal-50 text-teal-700', iconBg: 'bg-teal-500', trend: true, sub: 'Terdaftar di sistem' },
    { label: 'Alat Rusak Aktif', val: String(damagedCount), icon: AlertTriangle, color: 'bg-orange-50 text-orange-700', iconBg: 'bg-orange-500', trend: false, sub: 'Belum selesai ditangani' },
    { label: 'Work Order Hari Ini', val: String(todayOrders.length), icon: CheckCircle, color: 'bg-indigo-50 text-indigo-700', iconBg: 'bg-indigo-500', trend: true, sub: 'Total pekerjaan hari ini' },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-gray-900" style={{fontSize: '1.4rem', fontWeight: 700}}>Dashboard Overview</h1>
        <p className="text-gray-500 text-sm">Selamat datang. Berikut ringkasan aktivitas hari ini – {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {statCards.map(card => (
          <div key={card.label} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-xs text-gray-500 leading-tight">{card.label}</p>
                <p className={`font-bold mt-1 ${card.color.split(' ')[1]}`} style={{fontSize: '1.1rem'}}>{card.val}</p>
              </div>
              <div className={`${card.iconBg} p-2 rounded-lg`}>
                <card.icon size={18} className="text-white" />
              </div>
            </div>
            <p className="text-xs text-gray-400">{card.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        {/* Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-gray-900" style={{fontWeight: 600}}>Pendapatan 7 Hari Terakhir</h3>
              <p className="text-xs text-gray-400">Dalam juta Rupiah (Rp)</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#9CA3AF' }} axisLine={false} tickLine={false} tickFormatter={v => `${v}jt`} />
              <Tooltip formatter={(val) => [`Rp ${Number(val).toFixed(1)} juta`, 'Pendapatan']} />
              <Bar dataKey="income" fill="#0A2547" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pending orders */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-900" style={{fontWeight: 600}}>Order Pending</h3>
            <Link to="/admin/transactions" className="text-xs text-blue-700 hover:underline flex items-center gap-1">
              Semua <ArrowRight size={12} />
            </Link>
          </div>
          {pendingOrders.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle size={36} className="text-green-400 mx-auto mb-2" />
              <p className="text-sm text-gray-400">Semua pesanan sudah dibayar!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingOrders.slice(0, 4).map(o => (
                <div key={o.id} className="flex items-start gap-3 p-3 bg-yellow-50 rounded-xl border border-yellow-100">
                  <div className="bg-yellow-400 rounded-lg p-1.5 flex-shrink-0">
                    <Clock size={14} className="text-yellow-900" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-gray-800 truncate">{o.namaCustomer}</p>
                    <p className="text-xs text-gray-500 truncate">{o.namaKapal}</p>
                    <p className="text-xs font-bold text-orange-600 mt-0.5">{formatRp(o.total)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent orders */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="text-gray-900" style={{fontWeight: 600}}>Work Order Hari Ini</h3>
          <Link to="/admin/transactions" className="text-xs text-blue-700 hover:underline flex items-center gap-1">
            Lihat semua <ArrowRight size={12} />
          </Link>
        </div>
        {todayOrders.length === 0 ? (
          <div className="py-12 text-center text-gray-400 text-sm">Belum ada work order hari ini</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  {['Invoice', 'Pelanggan', 'Kapal', 'Total', 'Status', 'Pembayaran'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {todayOrders.map(o => (
                  <tr key={o.id} className="border-t border-gray-50 hover:bg-gray-50 transition">
                    <td className="px-4 py-3 text-xs font-mono text-gray-600">{o.nomorInvoice}</td>
                    <td className="px-4 py-3 text-sm text-gray-800">{o.namaCustomer}</td>
                    <td className="px-4 py-3 text-xs text-gray-500">{o.namaKapal}</td>
                    <td className="px-4 py-3 text-sm font-semibold text-gray-900">{formatRp(o.total)}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${
                        o.statusPembayaran === 'lunas' ? 'bg-green-100 text-green-700' :
                        o.statusPembayaran === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {o.statusPembayaran === 'lunas' ? 'Lunas' : o.statusPembayaran === 'pending' ? 'Pending' : 'Batal'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500 uppercase">{o.metodePembayaran || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
