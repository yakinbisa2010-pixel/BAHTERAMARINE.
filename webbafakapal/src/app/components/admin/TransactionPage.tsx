import { useState, useEffect, useRef } from "react";
import {
  store,
  uid,
  invoiceNo,
  today,
  formatRp,
} from "../../lib/store";
import type {
  WorkOrder,
  ServiceLine,
  EquipmentLine,
} from "../../lib/types";
import {
  Plus,
  Trash2,
  X,
  Save,
  QrCode,
  Building2,
  DollarSign,
  CheckCircle,
  Clock,
  MessageCircle,
  Printer,
  CreditCard,
  Eye,
} from "lucide-react";

const PRESET_SERVICES = [
  { name: "Instalasi GPS Chartplotter", rate: 500000 },
  { name: "Instalasi Marine Radar", rate: 750000 },
  { name: "Instalasi AIS Transponder", rate: 500000 },
  { name: "Instalasi Radio VHF", rate: 400000 },
  { name: "Instalasi Radio SSB", rate: 600000 },
  { name: "Instalasi ECDIS", rate: 750000 },
  { name: "Instalasi Autopilot", rate: 650000 },
  { name: "Instalasi Gyro Compass", rate: 700000 },
  { name: "Instalasi BNWAS", rate: 500000 },
  { name: "Instalasi NAVTEX", rate: 400000 },
  { name: "Instalasi Wind Speed Sensor", rate: 450000 },
  { name: "Kalibrasi GPS & AIS", rate: 750000 },
  { name: "Kalibrasi Radar", rate: 750000 },
  { name: "Kalibrasi Gyro Compass", rate: 700000 },
  { name: "Kalibrasi Autopilot", rate: 650000 },
  { name: "Perbaikan Ringan Navigasi", rate: 600000 },
  { name: "Perbaikan Radar", rate: 750000 },
  { name: "Perbaikan Radio VHF/SSB", rate: 600000 },
  { name: "Perawatan Rutin Kapal", rate: 400000 },
  { name: "Perbaikan Mesin Kapal", rate: 750000 },
  { name: "Perbaikan Sistem Listrik", rate: 650000 },
  { name: "Konsultasi & Survey Teknis", rate: 300000 },
];

type PayModal = { order: WorkOrder } | null;
type ViewModal = { order: WorkOrder } | null;

export default function TransactionPage() {
  const [orders, setOrders] = useState<WorkOrder[]>([]);
  const [customers, setCustomers] = useState(
    store.getCustomers(),
  );
  const [staff, setStaff] = useState(
    store.getStaff().filter((s) => s.status === "aktif"),
  );
  const [showForm, setShowForm] = useState(false);
  const [payModal, setPayModal] = useState<PayModal>(null);
  const [viewModal, setViewModal] = useState<ViewModal>(null);
  const [filterDate, setFilterDate] = useState(today());
  const invoiceRef = useRef<HTMLDivElement>(null);

  // New order form state
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [selectedStaff, setSelectedStaff] = useState("");
  const [services, setServices] = useState<ServiceLine[]>([]);
  const [equipment, setEquipment] = useState<EquipmentLine[]>(
    [],
  );
  const [catatan, setCatatan] = useState("");

  // Payment state
  const [payMethod, setPayMethod] = useState<
    "qris" | "bca" | "bri" | "tunai"
  >("qris");

  useEffect(() => {
    setOrders(store.getWorkOrders());
  }, []);

  const refreshOrders = () => setOrders(store.getWorkOrders());

  // Service helpers
  const addService = () => {
    setServices([
      ...services,
      {
        id: uid(),
        namaLayanan: "",
        deskripsi: "",
        durasi: 1,
        tarifPerJam: 500000,
        total: 500000,
      },
    ]);
  };
  const updateService = (
    id: string,
    field: keyof ServiceLine,
    val: string | number,
  ) => {
    setServices(
      services.map((s) => {
        if (s.id !== id) return s;
        const updated = { ...s, [field]: val };
        updated.total = updated.durasi * updated.tarifPerJam;
        return updated;
      }),
    );
  };
  const removeService = (id: string) =>
    setServices(services.filter((s) => s.id !== id));

  // Equipment helpers
  const addEquipment = () => {
    setEquipment([
      ...equipment,
      {
        id: uid(),
        namaAlat: "",
        merk: "",
        status: "baru",
        harga: 0,
      },
    ]);
  };
  const updateEquipment = (
    id: string,
    field: keyof EquipmentLine,
    val: string | number,
  ) => {
    setEquipment(
      equipment.map((e) =>
        e.id === id ? { ...e, [field]: val } : e,
      ),
    );
  };
  const removeEquipment = (id: string) =>
    setEquipment(equipment.filter((e) => e.id !== id));

  const biayaJasa = services.reduce((s, l) => s + l.total, 0);
  const biayaAlat = equipment.reduce((s, e) => s + e.harga, 0);
  const subtotal = biayaJasa + biayaAlat;
  const ppn = Math.round(subtotal * 0.1);
  const total = subtotal + ppn;

  const submitOrder = () => {
    const cust = customers.find(
      (c) => c.id === selectedCustomer,
    );
    const stf = staff.find((s) => s.id === selectedStaff);
    if (!cust || services.length === 0) return;
    const order: WorkOrder = {
      id: uid(),
      nomorInvoice: invoiceNo(),
      customerId: cust.id,
      namaCustomer: cust.nama,
      teleponCustomer: cust.telepon,
      namaKapal: cust.namaKapal,
      tanggal: today(),
      layanan: services,
      peralatan: equipment,
      biayaJasa,
      biayaAlat,
      subtotal,
      ppn,
      total,
      metodePembayaran: "",
      statusPembayaran: "pending",
      staffId: stf?.id || "",
      namaStaff: stf?.nama || "",
      catatan,
      createdAt: new Date().toISOString(),
      paidAt: "",
    };
    const updated = [order, ...store.getWorkOrders()];
    store.saveWorkOrders(updated);
    setOrders(updated);
    setShowForm(false);
    setSelectedCustomer("");
    setSelectedStaff("");
    setServices([]);
    setEquipment([]);
    setCatatan("");
  };

  const confirmPayment = (order: WorkOrder) => {
    const updated = orders.map((o) =>
      o.id === order.id
        ? {
            ...o,
            statusPembayaran: "lunas" as const,
            metodePembayaran: payMethod,
            paidAt: new Date().toISOString(),
          }
        : o,
    );
    store.saveWorkOrders(updated);
    setOrders(updated);
    setPayModal(null);
    const paid = updated.find((o) => o.id === order.id)!;
    setViewModal({ order: paid });
  };

  const cancelOrder = (id: string) => {
    const updated = orders.map((o) =>
      o.id === id
        ? { ...o, statusPembayaran: "batal" as const }
        : o,
    );
    store.saveWorkOrders(updated);
    setOrders(updated);
  };

  const printInvoice = () => {
    if (!invoiceRef.current) return;
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(
      `<html><head><title>Invoice</title><style>body{font-family:sans-serif;padding:20px;}table{width:100%;border-collapse:collapse;}th,td{border:1px solid #ddd;padding:8px;text-align:left;}th{background:#0A2547;color:white;}</style></head><body>`,
    );
    w.document.write(invoiceRef.current.innerHTML);
    w.document.write("</body></html>");
    w.document.close();
    w.print();
  };

  const filteredOrders = orders.filter(
    (o) => o.tanggal === filterDate,
  );
  const todayIncome = filteredOrders
    .filter((o) => o.statusPembayaran === "lunas")
    .reduce((s, o) => s + o.total, 0);

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1
            className="text-gray-900"
            style={{ fontSize: "1.4rem", fontWeight: 700 }}
          >
            Transaksi Harian
          </h1>
          <p className="text-gray-500 text-sm">
            Buat dan kelola work order pekerjaan harian
          </p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-blue-900 text-white px-4 py-2.5 rounded-xl hover:bg-blue-800 transition text-sm font-semibold shadow-sm"
        >
          <Plus size={18} /> Buat Work Order
        </button>
      </div>

      {/* Filter & summary */}
      <div className="grid md:grid-cols-4 gap-4 mb-6">
        <div className="md:col-span-1">
          <label className="block text-xs font-medium text-gray-500 mb-1">
            Filter Tanggal
          </label>
          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          />
        </div>
        {[
          {
            label: "Total Transaksi",
            val: filteredOrders.length,
          },
          {
            label: "Lunas",
            val: filteredOrders.filter(
              (o) => o.statusPembayaran === "lunas",
            ).length,
          },
          { label: "Pendapatan", val: formatRp(todayIncome) },
        ].map((s) => (
          <div
            key={s.label}
            className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-center"
          >
            <p className="text-xs text-gray-500 mb-1">
              {s.label}
            </p>
            <p
              className="font-bold text-gray-900"
              style={{ fontSize: "1.1rem" }}
            >
              {s.val}
            </p>
          </div>
        ))}
      </div>

      {/* Orders list */}
      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-100 py-16 text-center">
            <DollarSign
              size={40}
              className="text-gray-300 mx-auto mb-3"
            />
            <p className="text-gray-400 text-sm">
              Belum ada transaksi pada tanggal ini
            </p>
          </div>
        ) : (
          filteredOrders.map((o) => (
            <div
              key={o.id}
              className="bg-white rounded-xl shadow-sm border border-gray-100 p-5"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-mono text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                      {o.nomorInvoice}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        o.statusPembayaran === "lunas"
                          ? "bg-green-100 text-green-700"
                          : o.statusPembayaran === "pending"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-red-100 text-red-700"
                      }`}
                    >
                      {o.statusPembayaran === "lunas"
                        ? "✓ Lunas"
                        : o.statusPembayaran === "pending"
                          ? "⏳ Pending"
                          : "✗ Batal"}
                    </span>
                    {o.metodePembayaran && (
                      <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-full uppercase">
                        {o.metodePembayaran}
                      </span>
                    )}
                  </div>
                  <h3 className="font-semibold text-gray-900">
                    {o.namaCustomer}
                  </h3>
                  <p className="text-sm text-gray-500">
                    ⚓ {o.namaKapal}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {o.layanan.map((l) => (
                      <span
                        key={l.id}
                        className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-lg"
                      >
                        {l.namaLayanan}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-gray-400 mb-1">
                    Teknisi: {o.namaStaff || "-"}
                  </div>
                  <div className="text-2xl font-bold text-gray-900">
                    {formatRp(o.total)}
                  </div>
                  <div className="text-xs text-gray-400 mt-1">
                    Jasa: {formatRp(o.biayaJasa)} | Alat:{" "}
                    {formatRp(o.biayaAlat)}
                  </div>
                  <div className="flex gap-2 mt-3 justify-end">
                    <button
                      onClick={() => setViewModal({ order: o })}
                      className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition"
                      title="Lihat Detail"
                    >
                      <Eye size={16} />
                    </button>
                    {o.statusPembayaran === "pending" && (
                      <>
                        <button
                          onClick={() => {
                            setPayModal({ order: o });
                            setPayMethod("qris");
                          }}
                          className="flex items-center gap-1.5 bg-green-500 text-white px-3 py-2 rounded-xl hover:bg-green-600 transition text-xs font-semibold"
                        >
                          <CreditCard size={14} /> Bayar
                        </button>
                        <button
                          onClick={() => cancelOrder(o.id)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition"
                          title="Batalkan"
                        >
                          <X size={16} />
                        </button>
                      </>
                    )}
                    {o.statusPembayaran === "lunas" && (
                      <a
                        href={`https://wa.me/62${o.teleponCustomer.replace(/^0/, "")}?text=${encodeURIComponent(`Halo ${o.namaCustomer}, invoice ${o.nomorInvoice} untuk kapal ${o.namaKapal} senilai ${formatRp(o.total)} telah kami proses. Terima kasih telah menggunakan layanan Bahtera Kelautan Service!`)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1.5 bg-green-500 text-white px-3 py-2 rounded-xl hover:bg-green-600 transition text-xs font-semibold"
                      >
                        <MessageCircle size={14} /> WA
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* ============ FORM MODAL ============ */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl my-4">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-900">
                Buat Work Order Baru
              </h3>
              <button
                onClick={() => setShowForm(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-6">
              {/* Customer & Staff */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Pelanggan *
                  </label>
                  <select
                    value={selectedCustomer}
                    onChange={(e) =>
                      setSelectedCustomer(e.target.value)
                    }
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="">Pilih pelanggan</option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nama} – {c.namaKapal}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Petugas / Teknisi
                  </label>
                  <select
                    value={selectedStaff}
                    onChange={(e) =>
                      setSelectedStaff(e.target.value)
                    }
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="">Pilih petugas</option>
                    {staff.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nama} – {s.jabatan}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Services */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-semibold text-gray-700">
                    Layanan / Jasa *
                  </label>
                  <button
                    onClick={addService}
                    className="text-xs text-blue-700 hover:underline flex items-center gap-1"
                  >
                    <Plus size={13} /> Tambah Baris
                  </button>
                </div>
                {services.length === 0 && (
                  <div className="text-center py-6 border-2 border-dashed border-gray-200 rounded-xl text-gray-400 text-sm">
                    Klik "+ Tambah Baris" untuk menambah layanan
                  </div>
                )}
                <div className="space-y-3">
                  {services.map((s) => (
                    <div
                      key={s.id}
                      className="bg-gray-50 rounded-xl p-4 space-y-3"
                    >
                      <div className="flex gap-2">
                        <div className="flex-1">
                          <select
                            value={s.namaLayanan}
                            onChange={(e) => {
                              const preset =
                                PRESET_SERVICES.find(
                                  (p) =>
                                    p.name === e.target.value,
                                );
                              updateService(
                                s.id,
                                "namaLayanan",
                                e.target.value,
                              );
                              if (preset)
                                updateService(
                                  s.id,
                                  "tarifPerJam",
                                  preset.rate,
                                );
                            }}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">
                              Pilih atau ketik layanan
                            </option>
                            {PRESET_SERVICES.map((p) => (
                              <option
                                key={p.name}
                                value={p.name}
                              >
                                {p.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <button
                          onClick={() => removeService(s.id)}
                          className="text-red-400 hover:text-red-600 p-1"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                      {s.namaLayanan === "" && (
                        <input
                          placeholder="Nama layanan (jika tidak ada di daftar)"
                          value={s.namaLayanan}
                          onChange={(e) =>
                            updateService(
                              s.id,
                              "namaLayanan",
                              e.target.value,
                            )
                          }
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      )}
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="text-xs text-gray-500 mb-1 block">
                            Durasi (jam)
                          </label>
                          <input
                            type="number"
                            min={0.5}
                            step={0.5}
                            value={s.durasi}
                            onChange={(e) =>
                              updateService(
                                s.id,
                                "durasi",
                                parseFloat(e.target.value) || 0,
                              )
                            }
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-gray-500 mb-1 block">
                            Tarif/Jam (Rp)
                          </label>
                          <input
                            type="number"
                            min={0}
                            step={50000}
                            value={s.tarifPerJam}
                            onChange={(e) =>
                              updateService(
                                s.id,
                                "tarifPerJam",
                                parseInt(e.target.value) || 0,
                              )
                            }
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-gray-500 mb-1 block">
                            Total (Rp)
                          </label>
                          <div className="px-3 py-2 bg-blue-50 border border-blue-100 rounded-lg text-sm font-semibold text-blue-800">
                            {formatRp(s.total)}
                          </div>
                        </div>
                      </div>
                      <input
                        placeholder="Deskripsi pekerjaan (opsional)"
                        value={s.deskripsi}
                        onChange={(e) =>
                          updateService(
                            s.id,
                            "deskripsi",
                            e.target.value,
                          )
                        }
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Equipment */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-semibold text-gray-700">
                    Peralatan / Suku Cadang
                  </label>
                  <button
                    onClick={addEquipment}
                    className="text-xs text-blue-700 hover:underline flex items-center gap-1"
                  >
                    <Plus size={13} /> Tambah Alat
                  </button>
                </div>
                <div className="space-y-3">
                  {equipment.map((e) => (
                    <div
                      key={e.id}
                      className="bg-gray-50 rounded-xl p-4"
                    >
                      <div className="grid grid-cols-4 gap-2">
                        <div className="col-span-2">
                          <input
                            placeholder="Nama alat / suku cadang"
                            value={e.namaAlat}
                            onChange={(v) =>
                              updateEquipment(
                                e.id,
                                "namaAlat",
                                v.target.value,
                              )
                            }
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <input
                            placeholder="Merek"
                            value={e.merk}
                            onChange={(v) =>
                              updateEquipment(
                                e.id,
                                "merk",
                                v.target.value,
                              )
                            }
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div className="flex gap-1">
                          <select
                            value={e.status}
                            onChange={(v) =>
                              updateEquipment(
                                e.id,
                                "status",
                                v.target.value,
                              )
                            }
                            className="flex-1 px-2 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="baru">Baru</option>
                            <option value="bekas">Bekas</option>
                          </select>
                          <button
                            onClick={() =>
                              removeEquipment(e.id)
                            }
                            className="text-red-400 hover:text-red-600 p-1"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                      <div className="mt-2">
                        <input
                          type="number"
                          min={0}
                          placeholder="Harga alat (Rp)"
                          value={e.harga || ""}
                          onChange={(v) =>
                            updateEquipment(
                              e.id,
                              "harga",
                              parseInt(v.target.value) || 0,
                            )
                          }
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Catatan
                </label>
                <textarea
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  rows={2}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  placeholder="Catatan tambahan..."
                />
              </div>

              {/* Summary */}
              <div className="bg-blue-50 rounded-xl p-4 space-y-2">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Biaya Jasa</span>
                  <span>{formatRp(biayaJasa)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Biaya Alat / Suku Cadang</span>
                  <span>{formatRp(biayaAlat)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600 border-t border-blue-100 pt-2">
                  <span>Subtotal</span>
                  <span>{formatRp(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>PPN 10%</span>
                  <span>{formatRp(ppn)}</span>
                </div>
                <div className="flex justify-between font-bold text-blue-900 text-lg border-t border-blue-200 pt-2">
                  <span>TOTAL</span>
                  <span>{formatRp(total)}</span>
                </div>
              </div>
            </div>
            <div className="flex gap-3 px-6 py-4 border-t border-gray-100">
              <button
                onClick={() => setShowForm(false)}
                className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 transition text-sm"
              >
                Batal
              </button>
              <button
                onClick={submitOrder}
                disabled={
                  !selectedCustomer || services.length === 0
                }
                className="flex-1 py-2.5 bg-blue-900 text-white rounded-xl hover:bg-blue-800 transition text-sm font-semibold disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Save size={16} /> Simpan Work Order
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============ PAYMENT MODAL ============ */}
      {payModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-900">
                Pembayaran
              </h3>
              <button
                onClick={() => setPayModal(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6">
              <div className="bg-blue-50 rounded-xl p-4 mb-5 text-center">
                <p className="text-xs text-gray-500 mb-1">
                  {payModal.order.nomorInvoice}
                </p>
                <p className="font-bold text-gray-900">
                  {payModal.order.namaCustomer}
                </p>
                <p className="text-xs text-gray-500">
                  {payModal.order.namaKapal}
                </p>
                <p className="text-3xl font-bold text-blue-900 mt-2">
                  {formatRp(payModal.order.total)}
                </p>
              </div>

              {/* Payment method tabs */}
              <div className="grid grid-cols-4 gap-2 mb-5">
                {[
                  { key: "qris", label: "QRIS", icon: QrCode },
                  { key: "bca", label: "BCA", icon: Building2 },
                  { key: "bri", label: "BRI", icon: Building2 },
                  {
                    key: "tunai",
                    label: "Tunai",
                    icon: DollarSign,
                  },
                ].map((m) => (
                  <button
                    key={m.key}
                    onClick={() =>
                      setPayMethod(m.key as typeof payMethod)
                    }
                    className={`flex flex-col items-center gap-1.5 py-3 rounded-xl border-2 transition text-xs font-semibold ${
                      payMethod === m.key
                        ? "border-blue-900 bg-blue-900 text-white"
                        : "border-gray-200 text-gray-600 hover:border-blue-300"
                    }`}
                  >
                    <m.icon size={20} />
                    {m.label}
                  </button>
                ))}
              </div>

              {payMethod === "qris" && (
                <div className="text-center">
                  <div className="bg-gray-50 rounded-xl p-4 inline-block mb-3">
                    <img
                      src={`https://i.ibb.co.com/0ycm4M43/Whats-App-Image-2026-06-28-at-12-07-12.jpg size=220x220&data=BKS-${payModal.order.nomorInvoice}-${payModal.order.total}&color=0A2547`}
                      alt="QRIS QR Code"
                      className="rounded-lg mx-auto"
                      width={200}
                      height={200}
                    />
                  </div>
                  <p className="text-sm font-semibold text-gray-900">
                    Scan QRIS di aplikasi e-wallet/m-banking
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    GoPay · OVO · Dana · ShopeePay · BCA Mobile
                    · BRImo · dan lainnya
                  </p>
                  <div className="mt-3 bg-blue-50 rounded-lg p-2 text-xs text-gray-600">
                    a/n{" "}
                    <strong>Bahtera marine Service</strong>
                  </div>
                </div>
              )}

              {payMethod === "bca" && (
                <div className="bg-blue-50 rounded-xl p-5 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">
                      Bank
                    </span>
                    <span className="font-bold text-blue-900 text-lg">
                      BCA
                    </span>
                  </div>
                  <div className="flex justify-between items-center border-t border-blue-100 pt-3">
                    <span className="text-sm text-gray-600">
                      Nomor Rekening
                    </span>
                    <span className="font-bold text-blue-900 text-xl tracking-wider">
                      1234567890
                    </span>
                  </div>
                  <div className="flex justify-between items-center border-t border-blue-100 pt-3">
                    <span className="text-sm text-gray-600">
                      Atas Nama
                    </span>
                    <span className="font-semibold text-gray-800">
                      Bahtera marine Service
                    </span>
                  </div>
                  <div className="flex justify-between items-center border-t border-blue-100 pt-3">
                    <span className="text-sm text-gray-600">
                      Nominal Transfer
                    </span>
                    <span className="font-bold text-green-700 text-lg">
                      {formatRp(payModal.order.total)}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 text-center mt-2">
                    Transfer persis sesuai nominal. Dana
                    langsung masuk ke rekening pemilik.
                  </p>
                </div>
              )}

              {payMethod === "bri" && (
                <div className="bg-blue-50 rounded-xl p-5 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">
                      Bank
                    </span>
                    <span className="font-bold text-blue-500 text-lg">
                      BRI
                    </span>
                  </div>
                  <div className="flex justify-between items-center border-t border-blue-100 pt-3">
                    <span className="text-sm text-gray-600">
                      Nomor Rekening
                    </span>
                    <span className="font-bold text-blue-700 text-xl tracking-wider">
                      009801234567
                    </span>
                  </div>
                  <div className="flex justify-between items-center border-t border-blue-100 pt-3">
                    <span className="text-sm text-gray-600">
                      Atas Nama
                    </span>
                    <span className="font-semibold text-gray-800">
                      Bahtera marine Service
                    </span>
                  </div>
                  <div className="flex justify-between items-center border-t border-blue-100 pt-3">
                    <span className="text-sm text-gray-600">
                      Nominal Transfer
                    </span>
                    <span className="font-bold text-green-700 text-lg">
                      {formatRp(payModal.order.total)}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 text-center mt-2">
                    Transfer persis sesuai nominal. Dana
                    langsung masuk ke rekening pemilik.
                  </p>
                </div>
              )}

              {payMethod === "tunai" && (
                <div className="bg-green-50 rounded-xl p-5 text-center">
                  <DollarSign
                    size={48}
                    className="text-green-500 mx-auto mb-3"
                  />
                  <p className="font-bold text-gray-900 text-xl">
                    {formatRp(payModal.order.total)}
                  </p>
                  <p className="text-sm text-gray-500 mt-2">
                    Pembayaran diterima secara tunai di lokasi
                  </p>
                </div>
              )}
            </div>
            <div className="flex gap-3 px-6 py-4 border-t border-gray-100">
              <button
                onClick={() => setPayModal(null)}
                className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 transition text-sm"
              >
                Batal
              </button>
              <button
                onClick={() => confirmPayment(payModal.order)}
                className="flex-1 py-2.5 bg-green-500 text-white rounded-xl hover:bg-green-600 transition text-sm font-semibold flex items-center justify-center gap-2"
              >
                <CheckCircle size={16} /> Konfirmasi Pembayaran
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============ VIEW / INVOICE MODAL ============ */}
      {viewModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-4">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-900">
                Invoice Detail
              </h3>
              <div className="flex gap-2">
                {viewModal.order.statusPembayaran ===
                  "lunas" && (
                  <>
                    <button
                      onClick={printInvoice}
                      className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900 border border-gray-200 px-3 py-2 rounded-lg"
                    >
                      <Printer size={15} /> Cetak
                    </button>
                    <a
                      href={`https://wa.me/+628214836452${viewModal.order.teleponCustomer.replace(/^0/, "")}?text=${encodeURIComponent(`Halo ${viewModal.order.namaCustomer}! Berikut konfirmasi pembayaran invoice ${viewModal.order.nomorInvoice} untuk kapal ${viewModal.order.namaKapal} senilai ${formatRp(viewModal.order.total)}. Terima kasih telah menggunakan Bahtera marine Service!`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1.5 text-sm bg-green-500 text-white px-3 py-2 rounded-lg hover:bg-green-600 transition"
                    >
                      <MessageCircle size={15} /> Kirim ke WA
                    </a>
                  </>
                )}
                <button
                  onClick={() => setViewModal(null)}
                  className="text-gray-400 hover:text-gray-600 p-1"
                >
                  <X size={20} />
                </button>
              </div>
            </div>
            <div className="p-6" ref={invoiceRef}>
              {/* Invoice header */}
              <div className="flex justify-between items-start mb-6 pb-6 border-b border-gray-100">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="bg-blue-900 p-2 rounded-lg">
                      <span className="text-yellow-400 font-bold text-sm">
                        BKS
                      </span>
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 text-sm">
                        Bahtera marine Service
                      </p>
                      <p className="text-xs text-gray-500">
                        Jl. Pelabuhan trisakti,Jalan Barito
                        Hilir No. 6, Kecamatan Banjarmasin
                        Barat, Kota Banjarmasin, Kalimantan
                        Selatan
                      </p>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-mono text-sm font-bold text-blue-900">
                    {viewModal.order.nomorInvoice}
                  </p>
                  <p className="text-xs text-gray-500">
                    Tanggal:{" "}
                    {new Date(
                      viewModal.order.createdAt,
                    ).toLocaleDateString("id-ID")}
                  </p>
                  {viewModal.order.paidAt && (
                    <p className="text-xs text-gray-500">
                      Dibayar:{" "}
                      {new Date(
                        viewModal.order.paidAt,
                      ).toLocaleString("id-ID")}
                    </p>
                  )}
                  <span
                    className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-bold ${
                      viewModal.order.statusPembayaran ===
                      "lunas"
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {viewModal.order.statusPembayaran.toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Bill to */}
              <div className="grid grid-cols-2 gap-6 mb-6">
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">
                    Tagihan Kepada
                  </p>
                  <p className="font-semibold text-gray-900">
                    {viewModal.order.namaCustomer}
                  </p>
                  <p className="text-sm text-gray-600">
                    ⚓ {viewModal.order.namaKapal}
                  </p>
                  <p className="text-sm text-gray-500">
                    {viewModal.order.teleponCustomer}
                  </p>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">
                    Dikerjakan Oleh
                  </p>
                  <p className="font-semibold text-gray-900">
                    {viewModal.order.namaStaff ||
                      "Tim Bahtera Kelautan"}
                  </p>
                  <p className="text-sm text-gray-500">
                    Pembayaran:{" "}
                    <strong>
                      {viewModal.order.metodePembayaran?.toUpperCase() ||
                        "Belum dibayar"}
                    </strong>
                  </p>
                </div>
              </div>

              {/* Services table */}
              <div className="mb-4">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">
                  Layanan / Jasa
                </p>
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-blue-900 text-white">
                      <th className="text-left px-3 py-2 text-xs rounded-tl-lg">
                        Layanan
                      </th>
                      <th className="text-center px-3 py-2 text-xs">
                        Durasi
                      </th>
                      <th className="text-right px-3 py-2 text-xs">
                        Tarif/Jam
                      </th>
                      <th className="text-right px-3 py-2 text-xs rounded-tr-lg">
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {viewModal.order.layanan.map((l, i) => (
                      <tr
                        key={l.id}
                        className={
                          i % 2 === 0
                            ? "bg-gray-50"
                            : "bg-white"
                        }
                      >
                        <td className="px-3 py-2">
                          <p className="font-medium">
                            {l.namaLayanan}
                          </p>
                          {l.deskripsi && (
                            <p className="text-xs text-gray-400">
                              {l.deskripsi}
                            </p>
                          )}
                        </td>
                        <td className="px-3 py-2 text-center text-gray-600">
                          {l.durasi} jam
                        </td>
                        <td className="px-3 py-2 text-right text-gray-600">
                          {formatRp(l.tarifPerJam)}
                        </td>
                        <td className="px-3 py-2 text-right font-semibold">
                          {formatRp(l.total)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {viewModal.order.peralatan.length > 0 && (
                <div className="mb-4">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">
                    Peralatan / Suku Cadang
                  </p>
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="bg-gray-700 text-white">
                        <th className="text-left px-3 py-2 text-xs rounded-tl-lg">
                          Alat
                        </th>
                        <th className="text-center px-3 py-2 text-xs">
                          Merek
                        </th>
                        <th className="text-center px-3 py-2 text-xs">
                          Status
                        </th>
                        <th className="text-right px-3 py-2 text-xs rounded-tr-lg">
                          Harga
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {viewModal.order.peralatan.map((e, i) => (
                        <tr
                          key={e.id}
                          className={
                            i % 2 === 0
                              ? "bg-gray-50"
                              : "bg-white"
                          }
                        >
                          <td className="px-3 py-2 font-medium">
                            {e.namaAlat}
                          </td>
                          <td className="px-3 py-2 text-center text-gray-500">
                            {e.merk}
                          </td>
                          <td className="px-3 py-2 text-center">
                            <span
                              className={`text-xs px-2 py-0.5 rounded-full ${e.status === "baru" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}
                            >
                              {e.status === "baru"
                                ? "Baru"
                                : "Bekas"}
                            </span>
                          </td>
                          <td className="px-3 py-2 text-right font-semibold">
                            {formatRp(e.harga)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Totals */}
              <div className="bg-blue-50 rounded-xl p-4">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>Biaya Jasa</span>
                    <span>
                      {formatRp(viewModal.order.biayaJasa)}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Biaya Alat</span>
                    <span>
                      {formatRp(viewModal.order.biayaAlat)}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-600 border-t border-blue-200 pt-1.5">
                    <span>Subtotal</span>
                    <span>
                      {formatRp(viewModal.order.subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>PPN 5%</span>
                    <span>{formatRp(viewModal.order.ppn)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-blue-900 text-base border-t border-blue-200 pt-1.5">
                    <span>TOTAL PEMBAYARAN</span>
                    <span>
                      {formatRp(viewModal.order.total)}
                    </span>
                  </div>
                </div>
              </div>

              {viewModal.order.catatan && (
                <div className="mt-4 bg-yellow-50 border border-yellow-100 rounded-xl p-3">
                  <p className="text-xs font-semibold text-gray-600 mb-1">
                    Catatan:
                  </p>
                  <p className="text-sm text-gray-700">
                    {viewModal.order.catatan}
                  </p>
                </div>
              )}

              <p className="text-center text-xs text-gray-400 mt-4">
                Terima kasih telah menggunakan layanan Bahtera
                marine Service
              </p>
            </div>
            <div className="px-6 py-4 border-t border-gray-100">
              <button
                onClick={() => setViewModal(null)}
                className="w-full py-2.5 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 transition text-sm"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}