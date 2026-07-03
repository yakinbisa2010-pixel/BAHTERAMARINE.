import { useState, useEffect } from 'react';
import { store, uid, today } from '../../lib/store';
import type { Customer } from '../../lib/types';
import { Plus, Trash2, Edit2, Save, X, Users, Phone, MapPin, Search } from 'lucide-react';

const JENIS_KAPAL = ['Kapal Barang', 'Kapal Penumpang', 'Kapal Tanker', 'Kapal Nelayan', 'Kapal Tugboat', 'Kapal Ferry', 'Kapal Ro-Ro', 'Kapal Kontainer', 'Kapal Pesiar', 'Lainnya'];

const EMPTY: Omit<Customer, 'id' | 'tanggalDaftar'> = {
  nama: '', telepon: '', namaKapal: '', jenisKapal: '', noPelayaran: '', alamat: '',
};

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ ...EMPTY });
  const [editId, setEditId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  useEffect(() => { setCustomers(store.getCustomers()); }, []);

  const save = () => {
    if (!form.nama || !form.telepon || !form.namaKapal) return;
    let updated: Customer[];
    if (editId) {
      updated = customers.map(c => c.id === editId ? { ...c, ...form } : c);
    } else {
      updated = [...customers, { id: uid(), ...form, tanggalDaftar: today() }];
    }
    store.saveCustomers(updated);
    setCustomers(updated);
    setShowForm(false);
    setEditId(null);
    setForm({ ...EMPTY });
  };

  const startEdit = (c: Customer) => {
    setForm({ nama: c.nama, telepon: c.telepon, namaKapal: c.namaKapal, jenisKapal: c.jenisKapal, noPelayaran: c.noPelayaran, alamat: c.alamat });
    setEditId(c.id);
    setShowForm(true);
  };

  const del = (id: string) => {
    const updated = customers.filter(c => c.id !== id);
    store.saveCustomers(updated);
    setCustomers(updated);
    setDeleteConfirm(null);
  };

  const filtered = customers.filter(c =>
    c.nama.toLowerCase().includes(search.toLowerCase()) ||
    c.namaKapal.toLowerCase().includes(search.toLowerCase()) ||
    c.telepon.includes(search)
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-gray-900" style={{fontSize: '1.4rem', fontWeight: 700}}>Data Pelanggan</h1>
          <p className="text-gray-500 text-sm">Kelola data pelanggan dan informasi kapal mereka</p>
        </div>
        <button
          onClick={() => { setShowForm(true); setEditId(null); setForm({ ...EMPTY }); }}
          className="flex items-center gap-2 bg-blue-900 text-white px-4 py-2.5 rounded-xl hover:bg-blue-800 transition text-sm font-semibold shadow-sm"
        >
          <Plus size={18} /> Tambah Pelanggan
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Total Pelanggan', val: customers.length, color: 'text-blue-700', bg: 'bg-blue-50' },
          { label: 'Kapal Terdaftar', val: customers.length, color: 'text-teal-700', bg: 'bg-teal-50' },
          { label: 'Bergabung Bulan Ini', val: customers.filter(c => c.tanggalDaftar.startsWith(new Date().toISOString().slice(0, 7))).length, color: 'text-green-700', bg: 'bg-green-50' },
        ].map(s => (
          <div key={s.label} className={`${s.bg} rounded-xl p-4 text-center`}>
            <p className={`font-bold text-2xl ${s.color}`}>{s.val}</p>
            <p className="text-xs text-gray-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Cari nama, kapal, atau telepon..."
          className="w-full sm:w-80 pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        />
      </div>

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-900">{editId ? 'Edit Pelanggan' : 'Tambah Pelanggan Baru'}</h3>
              <button onClick={() => { setShowForm(false); setEditId(null); }} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Perusahaan / Pemilik Kapal *</label>
                <input
                  value={form.nama}
                  onChange={e => setForm({ ...form, nama: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="PT Contoh Shipping / Bapak Nama"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nomor Telepon / WhatsApp *</label>
                <input
                  value={form.telepon}
                  onChange={e => setForm({ ...form, telepon: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="08xxxxxxxxxx"
                  type="tel"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nama Kapal *</label>
                  <input
                    value={form.namaKapal}
                    onChange={e => setForm({ ...form, namaKapal: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="KM Nama Kapal"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Jenis Kapal</label>
                  <select
                    value={form.jenisKapal}
                    onChange={e => setForm({ ...form, jenisKapal: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="">Pilih jenis</option>
                    {JENIS_KAPAL.map(j => <option key={j} value={j}>{j}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">No. Pelayaran / </label>
                <input
                  value={form.noPelayaran}
                  onChange={e => setForm({ ...form, noPelayaran: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Nomor pelayaran"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Alamat</label>
                <textarea
                  value={form.alamat}
                  onChange={e => setForm({ ...form, alamat: e.target.value })}
                  rows={2}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  placeholder="Alamat kantor / dermaga"
                />
              </div>
            </div>
            <div className="flex gap-3 px-6 py-4 border-t border-gray-100">
              <button onClick={() => { setShowForm(false); setEditId(null); }} className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 transition text-sm">Batal</button>
              <button onClick={save} className="flex-1 py-2.5 bg-blue-900 text-white rounded-xl hover:bg-blue-800 transition text-sm font-semibold flex items-center justify-center gap-2">
                <Save size={16} /> {editId ? 'Simpan' : 'Tambah Pelanggan'}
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
            <h3 className="font-bold text-gray-900 mb-2">Hapus Pelanggan?</h3>
            <p className="text-gray-500 text-sm mb-6">Data pelanggan ini akan dihapus permanen.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 transition text-sm">Batal</button>
              <button onClick={() => del(deleteConfirm)} className="flex-1 py-2.5 bg-red-500 text-white rounded-xl hover:bg-red-600 transition text-sm font-semibold">Hapus</button>
            </div>
          </div>
        </div>
      )}

      {/* Grid cards */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 py-16 text-center">
          <Users size={40} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-400 text-sm">Tidak ada pelanggan ditemukan</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(c => (
            <div key={c.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 bg-blue-900 rounded-xl flex items-center justify-center text-yellow-400 font-bold text-lg flex-shrink-0">
                    {c.nama[0]}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800 text-sm leading-tight">{c.nama}</p>
                    <p className="text-xs text-blue-600 mt-0.5">⚓ {c.namaKapal}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => startEdit(c)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition">
                    <Edit2 size={14} />
                  </button>
                  <button onClick={() => setDeleteConfirm(c.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <div className="space-y-2 mb-4">
                {c.jenisKapal && <div className="inline-block bg-blue-50 text-blue-700 text-xs px-2.5 py-1 rounded-full font-medium">{c.jenisKapal}</div>}
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <Phone size={12} className="flex-shrink-0" /> {c.telepon}
                </div>
                {c.noPelayaran && <div className="text-xs text-gray-400">No. Pelayaran: {c.noPelayaran}</div>}
                {c.alamat && (
                  <div className="flex items-start gap-2 text-xs text-gray-500">
                    <MapPin size={12} className="flex-shrink-0 mt-0.5" />
                    <span>{c.alamat}</span>
                  </div>
                )}
                <div className="text-xs text-gray-400">
                  Terdaftar: {new Date(c.tanggalDaftar).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                </div>
              </div>
              <a
                href={`https://wa.me/62${c.telepon.replace(/^0/, '')}?text=${encodeURIComponent(`Halo ${c.nama}, kami dari Bahtera marine Service. Ada yang bisa kami bantu?`)}`}
                target="_blank" rel="noreferrer"
                className="w-full flex items-center justify-center gap-2 bg-green-500 text-white py-2 rounded-xl text-xs font-semibold hover:bg-green-600 transition"
              >
                <Phone size={13} /> WhatsApp Pelanggan
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
