export interface Staff {
  id: string;
  nama: string;
  jabatan: string;
  telepon: string;
  email: string;
  tanggalGabung: string;
  status: 'aktif' | 'nonaktif';
}

export interface Customer {
  id: string;
  nama: string;
  telepon: string;
  namaKapal: string;
  jenisKapal: string;
  noPelayaran: string;
  alamat: string;
  tanggalDaftar: string;
}

export interface ServiceLine {
  id: string;
  namaLayanan: string;
  deskripsi: string;
  durasi: number;
  tarifPerJam: number;
  total: number;
}

export interface EquipmentLine {
  id: string;
  namaAlat: string;
  merk: string;
  status: 'baru' | 'bekas';
  harga: number;
}

export interface WorkOrder {
  id: string;
  nomorInvoice: string;
  customerId: string;
  namaCustomer: string;
  teleponCustomer: string;
  namaKapal: string;
  tanggal: string;
  layanan: ServiceLine[];
  peralatan: EquipmentLine[];
  biayaJasa: number;
  biayaAlat: number;
  subtotal: number;
  ppn: number;
  total: number;
  metodePembayaran: 'qris' | 'bca' | 'bri' | 'tunai' | '';
  statusPembayaran: 'pending' | 'lunas' | 'batal';
  staffId: string;
  namaStaff: string;
  catatan: string;
  createdAt: string;
  paidAt: string;
}

export interface AlatRusak {
  id: string;
  customerId: string;
  namaCustomer: string;
  namaKapal: string;
  namaAlat: string;
  kondisi: string;
  perluDiganti: boolean;
  estimasiBiaya: number;
  tanggalLapor: string;
  statusPerbaikan: 'dilaporkan' | 'dalam_proses' | 'selesai';
  catatan: string;
}

export interface Pengeluaran {
  id: string;
  tanggal: string;
  kategori: string;
  deskripsi: string;
  jumlah: number;
}
