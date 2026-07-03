import { useState, useEffect } from 'react';
import { store, uid, today, formatRp } from '../../lib/store';
import type { AlatRusak } from '../../lib/types';
import { Plus, Trash2, Edit2, Save, X, AlertTriangle, CheckCircle, Clock, Wrench } from 'lucide-react';

const ALAT_LIST = [
  'GPS Chartplotter', 'Echosounder / Fish Finder', 'Radio VHF Marine', 'Radio SSB (MF/HF)',
  'AIS Transponder', 'Wind Speed & Direction Sensor', 'ECDIS', 'Autopilot System',
  'Gyro Compass', 'NAVTEX Receiver', 'Marine Radar', 'BNWAS',
  'Mesin Utama Kapal', 'Mesin Bantu', 'Pompa Bilge', 'Sistem Listrik / Generator',
  'Kemudi / Steering System', 'Lainnya',
];

const STATUS_OPTIONS = [
  { val: 'dilaporkan', label: 'Dilaporkan', color: 'bg-red-100 text-red-700' },
  { val: 'dalam_proses', label: 'Dalam Proses', color: 'bg-yellow-100 text-yellow-700' },
  { val: 'selesai', label: 'Selesai', color: 'bg-green-100 text-green-700' },
];

const EMPTY: Omit<AlatRusak, 'id'> = {
  customerId: '', namaCustomer: '', namaKapal: '', namaAlat: '',
  kondisi: '', perluDiganti: false, estimasiBiaya: 0,
  tanggalLapor: today(), statusPerbaikan: 'dilaporkan', catatan: '',
};

export default function DamagedPage() {
  const [items, setItems] = useState<AlatRusak[]>([]);
  const [customers] = useState(store.getCustomers());
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Omit<AlatRusak, 'id'>>({ ...EMPTY });
  const [editId, setEditId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState('semua');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  useEffect(() => { setItems(store.getAlatRusak()); }, []);

  const selectCustomer = (id: string) => {
    const c = customers.find(c => c.id === id);
    setForm({ ...form, customerId: id, namaCustomer: c?.nama || '', namaKapal: c?.namaKapal || '' });
  };

  const save = () => {
    if (!form.namaAlat || !form.kondisi) return;
    let updated: AlatRusak[];
    if (editId) {
      updated = items.map(i => i.id === editId ? { ...i, ...form } : i);
    } else {
      updated = [{ id: uid(), ...form }, ...items];
    }
    store.saveAlatRusak(updated);
    setItems(updated);
    setShowForm(false);
    setEditId(null);
    setForm({ ...EMPTY });
  };

  const startEdit = (item: AlatRusak) => {
    setForm({ ...item });
    setEditId(item.id);
    setShowForm(true);
  };

  const del = (id: string) => {
    const updated = items.filter(i => i.id !== id);
    store.saveAlatRusak(updated);
    setItems(updated);
    setDeleteConfirm(null);
  };

  const updateStatus = (id: string, status: AlatRusak['statusPerbaikan']) => {
    const updated = items.map(i => i.id === id ? { ...i, statusPerbaikan: status } : i);
    store.saveAlatRusak(updated);
    setItems(updated);
  };

  const filtered = items.filter(i => filterStatus === 'semua' || i.statusPerbaikan === filterStatus);

  const counts = {
    semua: items.length,
    dilaporkan: items.filter(i => i.statusPerbaikan === 'dilaporkan').length,
    dalam_proses: items.filter(i => i.statusPerbaikan === 'dalam_proses').length,
    selesai: items.filter(i => i.statusPerbaikan === 'selesai').length,
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-gray-900" style={{fontSize: '1.4rem', fontWeight: 700}}>Peralatan Rusak</h1>
          <p className="text-gray-500 text-sm">Pantau alat yang rusak, kondisi, dan status perbaikannya</p>
        </div>
        <button
          onClick={() => { setShowForm(true); setEditId(null); setForm({ ...EMPTY }); }}
          className="flex items-center gap-2 bg-orange-500 text-white px-4 py-2.5 rounded-xl hover:bg-orange-600 transition text-sm font-semibold shadow-sm"
        >
          <Plus size={18} /> Laporkan Kerusakan
        </button>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-2 flex-wrap mb-6">
        {[
          { key: 'semua', label: 'Semua', icon: AlertTriangle, count: counts.semua },
          { key: 'dilaporkan', label: 'Dilaporkan', icon: AlertTriangle, count: counts.dilaporkan },
          { key: 'dalam_proses', label: 'Dalam Proses', icon: Wrench, count: counts.dalam_proses },
          { key: 'selesai', label: 'Selesai', icon: CheckCircle, count: counts.selesai },
        ].map(f => (
          <button
            key={f.key}
            onClick={() => setFilterStatus(f.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition border ${
              filterStatus === f.key
                ? 'bg-blue-900 text-white border-blue-900'
                : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
            }`}
          >
            <f.icon size={15} />
            {f.label}
            <span className={`text-xs px-1.5 py-0.5 rounded-full ${filterStatus === f.key ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'}`}>
              {f.count}
            </span>
          </button>
        ))}
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-red-50 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-red-700">{counts.dilaporkan}</p>
          <p className="text-xs text-gray-500 mt-1">Perlu Perhatian</p>
        </div>
        <div className="bg-yellow-50 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-yellow-700">{counts.dalam_proses}</p>
          <p className="text-xs text-gray-500 mt-1">Sedang Diperbaiki</p>
        </div>
        <div className="bg-green-50 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-green-700">{counts.selesai}</p>
          <p className="text-xs text-gray-500 mt-1">Selesai Diperbaiki</p>
        </div>
        <div className="bg-orange-50 rounded-xl p-4 text-center">
          <p className="text-lg font-bold text-orange-700">{formatRp(items.filter(i => i.statusPerbaikan !== 'selesai').reduce((s, i) => s + i.estimasiBiaya, 0))}</p>
          <p className="text-xs text-gray-500 mt-1">Total Estimasi Biaya</p>
        </div>
      </div>

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg my-4">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-900">{editId ? 'Edit Laporan' : 'Laporkan Kerusakan Alat'}</h3>
              <button onClick={() => { setShowForm(false); setEditId(null); }} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Pelanggan / Pemilik Kapal</label>
                <select
                  value={form.customerId}
                  onChange={e => selectCustomer(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Pilih pelanggan (opsional)</option>
                  {customers.map(c => <option key={c.id} value={c.id}>{c.nama} – {c.namaKapal}</option>)}
                </select>
              </div>
              {!form.customerId && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nama Pelanggan</label>
                    <input value={form.namaCustomer} onChange={e => setForm({ ...form, namaCustomer: e.target.value })}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Nama pelanggan" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nama Kapal</label>
                    <input value={form.namaKapal} onChange={e => setForm({ ...form, namaKapal: e.target.value })}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="KM nama kapal" />
                  </div>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Alat / Perangkat *</label>
                <select
                  value={form.namaAlat}
                  onChange={e => setForm({ ...form, namaAlat: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Pilih alat</option>
                  {ALAT_LIST.map(a => <option key={a} value={a}>{a}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kondisi Kerusakan *</label>
                <textarea
                  value={form.kondisi}
                  onChange={e => setForm({ ...form, kondisi: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  placeholder="Jelaskan kondisi kerusakan secara detail..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Estimasi Biaya (Rp)</label>
                  <input
                    type="number" min={0}
                    value={form.estimasiBiaya || ''}
                    onChange={e => setForm({ ...form, estimasiBiaya: parseInt(e.target.value) || 0 })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select
                    value={form.statusPerbaikan}
                    onChange={e => setForm({ ...form, statusPerbaikan: e.target.value as AlatRusak['statusPerbaikan'] })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {STATUS_OPTIONS.map(s => <option key={s.val} value={s.val}>{s.label}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="perluDiganti"
                  checked={form.perluDiganti}
                  onChange={e => setForm({ ...form, perluDiganti: e.target.checked })}
                  className="w-4 h-4 rounded"
                />
                <label htmlFor="perluDiganti" className="text-sm font-medium text-gray-700 cursor-pointer">
                  Alat perlu diganti (tidak bisa diperbaiki)
                </label>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Catatan Tambahan</label>
                <input
                  value={form.catatan}
                  onChange={e => setForm({ ...form, catatan: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Catatan perbaikan atau update terbaru..."
                />
              </div>
            </div>
            <div className="flex gap-3 px-6 py-4 border-t border-gray-100">
              <button onClick={() => { setShowForm(false); setEditId(null); }} className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 transition text-sm">Batal</button>
              <button onClick={save} className="flex-1 py-2.5 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition text-sm font-semibold flex items-center justify-center gap-2">
                <Save size={16} /> {editId ? 'Simpan Perubahan' : 'Laporkan'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center">
            <div className="bg-red-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 size={28} className="text-red-500" />
            </div>
            <h3 className="font-bold text-gray-900 mb-2">Hapus Laporan?</h3>
            <p className="text-gray-500 text-sm mb-6">Data laporan kerusakan ini akan dihapus permanen.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 transition text-sm">Batal</button>
              <button onClick={() => del(deleteConfirm)} className="flex-1 py-2.5 bg-red-500 text-white rounded-xl hover:bg-red-600 transition text-sm font-semibold">Hapus</button>
            </div>
          </div>
        </div>
      )}

      {/* Cards grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 py-16 text-center">
          <CheckCircle size={40} className="text-green-400 mx-auto mb-3" />
          <p className="text-gray-500 text-sm">
            {filterStatus === 'selesai' ? 'Belum ada laporan yang selesai' : 'Tidak ada laporan kerusakan'}
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(item => {
            const statusObj = STATUS_OPTIONS.find(s => s.val === item.statusPerbaikan)!;
            return (
              <div key={item.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className={`p-2 rounded-lg ${item.statusPerbaikan === 'dilaporkan' ? 'bg-red-100' : item.statusPerbaikan === 'dalam_proses' ? 'bg-yellow-100' : 'bg-green-100'}`}>
                      <AlertTriangle size={16} className={item.statusPerbaikan === 'dilaporkan' ? 'text-red-500' : item.statusPerbaikan === 'dalam_proses' ? 'text-yellow-600' : 'text-green-600'} />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">{item.namaAlat}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusObj.color}`}>{statusObj.label}</span>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => startEdit(item)} className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg"><Edit2 size={13} /></button>
                    <button onClick={() => setDeleteConfirm(item.id)} className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg"><Trash2 size={13} /></button>
                  </div>
                </div>

                {(item.namaCustomer || item.namaKapal) && (
                  <div className="bg-gray-50 rounded-lg p-3 mb-3 text-xs">
                    {item.namaCustomer && <p className="text-gray-700 font-medium">{item.namaCustomer}</p>}
                    {item.namaKapal && <p className="text-gray-500">⚓ {item.namaKapal}</p>}
                  </div>
                )}

                <p className="text-xs text-gray-600 mb-3 leading-relaxed">{item.kondisi}</p>

                <div className="space-y-1.5 mb-3 text-xs">
                  <div className="flex justify-between text-gray-500">
                    <span>Tanggal Lapor</span>
                    <span className="font-medium">{new Date(item.tanggalLapor).toLocaleDateString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between text-gray-500">
                    <span>Estimasi Biaya</span>
                    <span className="font-semibold text-orange-600">{formatRp(item.estimasiBiaya)}</span>
                  </div>
                  {item.perluDiganti && (
                    <div className="flex items-center gap-1.5 bg-red-50 text-red-700 px-2 py-1.5 rounded-lg">
                      <X size={13} />
                      <span className="font-medium">Perlu Diganti Baru</span>
                    </div>
                  )}
                </div>

                {item.catatan && (
                  <div className="bg-blue-50 rounded-lg p-2.5 mb-3">
                    <p className="text-xs text-gray-600 italic">"{item.catatan}"</p>
                  </div>
                )}

                {/* Status update */}
                <div className="flex gap-1.5">
                  {STATUS_OPTIONS.filter(s => s.val !== item.statusPerbaikan).map(s => (
                    <button
                      key={s.val}
                      onClick={() => updateStatus(item.id, s.val as AlatRusak['statusPerbaikan'])}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition ${s.color} hover:opacity-80`}
                    >
                      {s.val === 'dalam_proses' ? '→ Proses' : s.val === 'selesai' ? '✓ Selesai' : '↩ Laporan'}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
