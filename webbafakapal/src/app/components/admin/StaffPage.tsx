import { useState, useEffect } from 'react';
import { store, uid } from '../../lib/store';
import type { Staff } from '../../lib/types';
import { Plus, Trash2, Edit2, Save, X, UserCheck, Phone, Mail, Calendar } from 'lucide-react';

const JABATAN_LIST = [
  'Kepala Teknisi', 'Teknisi Senior Navigasi', 'Teknisi Elektro Kapal',
  'Teknisi Mekanik', 'Admin & Kasir', 'Teknisi Junior', 'Supervisor', 'Manager Operasional',
];

const EMPTY: Omit<Staff, 'id'> = {
  nama: '', jabatan: '', telepon: '', email: '',
  tanggalGabung: new Date().toISOString().split('T')[0], status: 'aktif',
};

export default function StaffPage() {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ ...EMPTY });
  const [editId, setEditId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  useEffect(() => { setStaff(store.getStaff()); }, []);

  const save = () => {
    if (!form.nama || !form.jabatan || !form.telepon) return;
    let updated: Staff[];
    if (editId) {
      updated = staff.map(s => s.id === editId ? { ...s, ...form } : s);
    } else {
      updated = [...staff, { id: uid(), ...form }];
    }
    store.saveStaff(updated);
    setStaff(updated);
    setShowForm(false);
    setEditId(null);
    setForm({ ...EMPTY });
  };

  const startEdit = (s: Staff) => {
    setForm({ nama: s.nama, jabatan: s.jabatan, telepon: s.telepon, email: s.email, tanggalGabung: s.tanggalGabung, status: s.status });
    setEditId(s.id);
    setShowForm(true);
  };

  const del = (id: string) => {
    const updated = staff.filter(s => s.id !== id);
    store.saveStaff(updated);
    setStaff(updated);
    setDeleteConfirm(null);
  };

  const filtered = staff.filter(s =>
    s.nama.toLowerCase().includes(search.toLowerCase()) ||
    s.jabatan.toLowerCase().includes(search.toLowerCase())
  );

  const toggleStatus = (id: string) => {
    const updated = staff.map(s => s.id === id ? { ...s, status: s.status === 'aktif' ? 'nonaktif' as const : 'aktif' as const } : s);
    store.saveStaff(updated);
    setStaff(updated);
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-gray-900" style={{fontSize: '1.4rem', fontWeight: 700}}>Data Petugas</h1>
          <p className="text-gray-500 text-sm">Kelola data teknisi dan staff Bahtera marine Service</p>
        </div>
        <button
          onClick={() => { setShowForm(true); setEditId(null); setForm({ ...EMPTY }); }}
          className="flex items-center gap-2 bg-blue-900 text-white px-4 py-2.5 rounded-xl hover:bg-blue-800 transition text-sm font-semibold shadow-sm"
        >
          <Plus size={18} /> Tambah Petugas
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Total Petugas', val: staff.length, color: 'text-blue-700', bg: 'bg-blue-50' },
          { label: 'Aktif', val: staff.filter(s => s.status === 'aktif').length, color: 'text-green-700', bg: 'bg-green-50' },
          { label: 'Non-Aktif', val: staff.filter(s => s.status === 'nonaktif').length, color: 'text-gray-600', bg: 'bg-gray-50' },
        ].map(s => (
          <div key={s.label} className={`${s.bg} rounded-xl p-4 text-center`}>
            <p className={`font-bold text-2xl ${s.color}`}>{s.val}</p>
            <p className="text-xs text-gray-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="mb-4">
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Cari nama atau jabatan petugas..."
          className="w-full sm:w-80 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        />
      </div>

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-900">{editId ? 'Edit Petugas' : 'Tambah Petugas Baru'}</h3>
              <button onClick={() => { setShowForm(false); setEditId(null); }} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap *</label>
                <input
                  value={form.nama}
                  onChange={e => setForm({ ...form, nama: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Nama lengkap petugas"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Jabatan *</label>
                <select
                  value={form.jabatan}
                  onChange={e => setForm({ ...form, jabatan: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="">Pilih jabatan</option>
                  {JABATAN_LIST.map(j => <option key={j} value={j}>{j}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Telepon / WhatsApp *</label>
                <input
                  value={form.telepon}
                  onChange={e => setForm({ ...form, telepon: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="08xxxxxxxxxx"
                  type="tel"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="email@contoh.com"
                  type="email"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Bergabung</label>
                  <input
                    type="date"
                    value={form.tanggalGabung}
                    onChange={e => setForm({ ...form, tanggalGabung: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={e => setForm({ ...form, status: e.target.value as 'aktif' | 'nonaktif' })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="aktif">Aktif</option>
                    <option value="nonaktif">Non-Aktif</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="flex gap-3 px-6 py-4 border-t border-gray-100">
              <button onClick={() => { setShowForm(false); setEditId(null); }} className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 transition text-sm">Batal</button>
              <button onClick={save} className="flex-1 py-2.5 bg-blue-900 text-white rounded-xl hover:bg-blue-800 transition text-sm font-semibold flex items-center justify-center gap-2">
                <Save size={16} /> {editId ? 'Simpan Perubahan' : 'Tambah Petugas'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center">
            <div className="bg-red-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 size={28} className="text-red-500" />
            </div>
            <h3 className="font-bold text-gray-900 mb-2">Hapus Petugas?</h3>
            <p className="text-gray-500 text-sm mb-6">Data petugas ini akan dihapus permanen dan tidak bisa dikembalikan.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 transition text-sm">Batal</button>
              <button onClick={() => del(deleteConfirm)} className="flex-1 py-2.5 bg-red-500 text-white rounded-xl hover:bg-red-600 transition text-sm font-semibold">Hapus</button>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 text-center">
            <UserCheck size={40} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-400 text-sm">Tidak ada petugas ditemukan</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Nama', 'Jabatan', 'Kontak', 'Bergabung', 'Status', 'Aksi'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(s => (
                  <tr key={s.id} className="border-t border-gray-50 hover:bg-gray-50 transition">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-blue-900 rounded-xl flex items-center justify-center text-yellow-400 font-bold text-sm flex-shrink-0">
                          {s.nama[0]}
                        </div>
                        <span className="font-semibold text-gray-800 text-sm">{s.nama}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-600">{s.jabatan}</td>
                    <td className="px-4 py-4">
                      <div className="text-xs space-y-1">
                        <div className="flex items-center gap-1.5 text-gray-600"><Phone size={12} /> {s.telepon}</div>
                        {s.email && <div className="flex items-center gap-1.5 text-gray-400"><Mail size={12} /> {s.email}</div>}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1.5 text-xs text-gray-500">
                        <Calendar size={12} />
                        {new Date(s.tanggalGabung).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <button onClick={() => toggleStatus(s.id)} className={`inline-flex px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                        s.status === 'aktif' ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                      }`}>
                        {s.status === 'aktif' ? 'Aktif' : 'Non-Aktif'}
                      </button>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => startEdit(s)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition">
                          <Edit2 size={15} />
                        </button>
                        <button onClick={() => setDeleteConfirm(s.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition">
                          <Trash2 size={15} />
                        </button>
                        <a
                          href={`https://wa.me/62${s.telepon.replace(/^0/, '')}?text=${encodeURIComponent(`Halo ${s.nama}, ada informasi dari Bahtera marine Service.`)}`}
                          target="_blank" rel="noreferrer"
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition text-xs font-medium"
                          title="Kirim WhatsApp"
                        >
                          WA
                        </a>
                      </div>
                    </td>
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
