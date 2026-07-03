import { useState, useEffect, useRef } from "react";
import { store, formatRp } from "../../lib/store";
import type { WorkOrder } from "../../lib/types";
import {
  FileText,
  Printer,
  MessageCircle,
  Search,
  Eye,
  X,
} from "lucide-react";

export default function InvoicePage() {
  const [orders, setOrders] = useState<WorkOrder[]>([]);
  const [search, setSearch] = useState("");
  const [filterMonth, setFilterMonth] = useState(
    new Date().toISOString().slice(0, 7),
  );
  const [viewOrder, setViewOrder] = useState<WorkOrder | null>(
    null,
  );
  const invoiceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const all = store.getWorkOrders();
    setOrders(
      all.filter((o) => o.statusPembayaran === "lunas"),
    );
  }, []);

  const filtered = orders.filter((o) => {
    const matchSearch =
      !search ||
      o.nomorInvoice
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      o.namaCustomer
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      o.namaKapal.toLowerCase().includes(search.toLowerCase());
    const matchMonth =
      !filterMonth || o.tanggal.startsWith(filterMonth);
    return matchSearch && matchMonth;
  });

  const totalInvoiced = filtered.reduce(
    (s, o) => s + o.total,
    0,
  );

  const printInvoice = (o: WorkOrder) => {
    const w = window.open("", "_blank");
    if (!w) return;
    w.document
      .write(`<!DOCTYPE html><html><head><title>Invoice ${o.nomorInvoice}</title>
    <style>
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body { font-family: Arial, sans-serif; padding: 30px; color: #333; font-size: 13px; }
      .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #0A2547; }
      .company-name { font-size: 18px; font-weight: bold; color: #0A2547; }
      .company-sub { font-size: 11px; color: #666; }
      .invoice-title { font-size: 22px; font-weight: bold; color: #0A2547; }
      .invoice-num { font-size: 12px; color: #666; font-family: monospace; }
      .status-badge { background: #dcfce7; color: #16a34a; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: bold; display: inline-block; margin-top: 5px; }
      .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 25px; }
      .info-box { background: #f9fafb; padding: 15px; border-radius: 8px; }
      .info-label { font-size: 10px; font-weight: bold; color: #666; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 5px; }
      .info-value { font-size: 13px; font-weight: 600; color: #111; }
      .info-sub { font-size: 11px; color: #555; }
      table { width: 100%; border-collapse: collapse; margin-bottom: 15px; }
      th { background: #0A2547; color: white; padding: 8px 12px; text-align: left; font-size: 11px; }
      td { padding: 8px 12px; border-bottom: 1px solid #f0f0f0; font-size: 12px; }
      tr:nth-child(even) { background: #f9fafb; }
      .section-title { font-size: 11px; font-weight: bold; color: #666; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; margin-top: 20px; }
      .totals { background: #f0f6ff; padding: 15px; border-radius: 8px; }
      .total-row { display: flex; justify-content: space-between; padding: 4px 0; font-size: 13px; }
      .total-row.final { font-size: 16px; font-weight: bold; color: #0A2547; border-top: 2px solid #0A2547; padding-top: 8px; margin-top: 5px; }
      .footer { text-align: center; margin-top: 30px; font-size: 11px; color: #888; border-top: 1px solid #eee; padding-top: 15px; }
    </style>
    </head><body>
    <div class="header">
      <div>
        <div class="company-name">Bahtera marine Service</div>
        <div class="company-sub">Jl. Pelabuhan trisakti,</div>
        <div class="company-sub">Telp: +62 812-3456-7890 | info@bahteramarineservise.id</div>
      </div>
      <div style="text-align:right">
        <div class="invoice-title">INVOICE</div>
        <div class="invoice-num">${o.nomorInvoice}</div>
        <div class="invoice-num">Tanggal: ${new Date(o.tanggal).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</div>
        <div class="status-badge">LUNAS - ${o.metodePembayaran?.toUpperCase()}</div>
      </div>
    </div>
    <div class="info-grid">
      <div class="info-box">
        <div class="info-label">Tagihan Kepada</div>
        <div class="info-value">${o.namaCustomer}</div>
        <div class="info-sub">⚓ ${o.namaKapal}</div>
        <div class="info-sub">${o.teleponCustomer}</div>
      </div>
      <div class="info-box">
        <div class="info-label">Dikerjakan Oleh</div>
        <div class="info-value">${o.namaStaff || "Tim Bahtera marineService"}</div>
        <div class="info-sub">Dibayar: ${o.paidAt ? new Date(o.paidAt).toLocaleString("id-ID") : "-"}</div>
        <div class="info-sub">Metode: ${o.metodePembayaran?.toUpperCase() || "-"}</div>
      </div>
    </div>
    <div class="section-title">Layanan / Jasa</div>
    <table>
      <thead><tr><th>Layanan</th><th>Deskripsi</th><th style="text-align:center">Durasi</th><th style="text-align:right">Tarif/Jam</th><th style="text-align:right">Total</th></tr></thead>
      <tbody>
        ${o.layanan
          .map(
            (l) => `<tr>
          <td><strong>${l.namaLayanan}</strong></td>
          <td style="color:#666">${l.deskripsi || "-"}</td>
          <td style="text-align:center">${l.durasi} jam</td>
          <td style="text-align:right">${formatRp(l.tarifPerJam)}</td>
          <td style="text-align:right;font-weight:600">${formatRp(l.total)}</td>
        </tr>`,
          )
          .join("")}
      </tbody>
    </table>
    ${
      o.peralatan.length > 0
        ? `
    <div class="section-title">Peralatan / Suku Cadang</div>
    <table>
      <thead><tr><th>Nama Alat</th><th>Merek</th><th style="text-align:center">Status</th><th style="text-align:right">Harga</th></tr></thead>
      <tbody>
        ${o.peralatan
          .map(
            (e) => `<tr>
          <td><strong>${e.namaAlat}</strong></td>
          <td>${e.merk}</td>
          <td style="text-align:center">${e.status === "baru" ? "Baru" : "Bekas"}</td>
          <td style="text-align:right;font-weight:600">${formatRp(e.harga)}</td>
        </tr>`,
          )
          .join("")}
      </tbody>
    </table>`
        : ""
    }
    <div class="totals">
      <div class="total-row"><span>Biaya Jasa</span><span>${formatRp(o.biayaJasa)}</span></div>
      <div class="total-row"><span>Biaya Alat / Suku Cadang</span><span>${formatRp(o.biayaAlat)}</span></div>
      <div class="total-row" style="border-top:1px solid #ccc;margin-top:5px;padding-top:5px"><span>Subtotal</span><span>${formatRp(o.subtotal)}</span></div>
      <div class="total-row"><span>PPN 10%</span><span>${formatRp(o.ppn)}</span></div>
      <div class="total-row final"><span>TOTAL PEMBAYARAN</span><span>${formatRp(o.total)}</span></div>
    </div>
    ${o.catatan ? `<div style="margin-top:15px;background:#fffbeb;padding:10px;border-radius:8px;font-size:11px;color:#666"><strong>Catatan:</strong> ${o.catatan}</div>` : ""}
    <div class="footer">
      Terima kasih telah menggunakan layanan Bahtera  marine Service<br>
       | infobahteramarineservice@gmail.com | +628214836452
    </div>
    </body></html>`);
    w.document.close();
    w.print();
  };

  return (
    <div>
      <div className="mb-6">
        <h1
          className="text-gray-900"
          style={{ fontSize: "1.4rem", fontWeight: 700 }}
        >
          Daftar Invoice
        </h1>
        <p className="text-gray-500 text-sm">
          Invoice dari semua transaksi yang sudah lunas
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari invoice, pelanggan, kapal..."
            className="pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white w-64"
          />
        </div>
        <input
          type="month"
          value={filterMonth}
          onChange={(e) => setFilterMonth(e.target.value)}
          className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        />
        <button
          onClick={() => {
            setSearch("");
            setFilterMonth("");
          }}
          className="px-4 py-2.5 text-sm text-gray-500 hover:text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-50 transition"
        >
          Reset
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-green-50 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-green-700">
            {filtered.length}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Total Invoice
          </p>
        </div>
        <div className="bg-blue-50 rounded-xl p-4 text-center">
          <p className="text-lg font-bold text-blue-700">
            {formatRp(totalInvoiced)}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Total Nilai
          </p>
        </div>
        <div className="bg-purple-50 rounded-xl p-4 text-center">
          <p className="text-lg font-bold text-purple-700">
            {filtered.length > 0
              ? formatRp(
                  Math.round(totalInvoiced / filtered.length),
                )
              : "Rp 0"}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Rata-Rata Invoice
          </p>
        </div>
      </div>

      {/* Invoice list */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 py-16 text-center">
          <FileText
            size={40}
            className="text-gray-300 mx-auto mb-3"
          />
          <p className="text-gray-400 text-sm">
            Tidak ada invoice ditemukan
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((o) => (
            <div
              key={o.id}
              className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="bg-green-100 p-3 rounded-xl flex-shrink-0">
                    <FileText
                      size={20}
                      className="text-green-700"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-sm font-bold text-blue-900">
                        {o.nomorInvoice}
                      </span>
                      <span className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full font-semibold">
                        LUNAS
                      </span>
                      <span className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full uppercase">
                        {o.metodePembayaran}
                      </span>
                    </div>
                    <p className="font-semibold text-gray-900">
                      {o.namaCustomer}
                    </p>
                    <p className="text-sm text-gray-500">
                      ⚓ {o.namaKapal}
                    </p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {o.layanan.slice(0, 3).map((l) => (
                        <span
                          key={l.id}
                          className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full"
                        >
                          {l.namaLayanan}
                        </span>
                      ))}
                      {o.layanan.length > 3 && (
                        <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                          +{o.layanan.length - 3} lagi
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-xs text-gray-400 mb-1">
                    {new Date(o.tanggal).toLocaleDateString(
                      "id-ID",
                      {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      },
                    )}
                  </div>
                  <div className="text-xl font-bold text-gray-900">
                    {formatRp(o.total)}
                  </div>
                  <div className="text-xs text-gray-400">
                    Teknisi: {o.namaStaff || "-"}
                  </div>
                  <div className="flex gap-2 mt-3 justify-end">
                    <button
                      onClick={() => setViewOrder(o)}
                      className="flex items-center gap-1.5 border border-gray-200 text-gray-600 px-3 py-2 rounded-xl hover:bg-gray-50 transition text-xs font-medium"
                    >
                      <Eye size={14} /> Detail
                    </button>
                    <button
                      onClick={() => printInvoice(o)}
                      className="flex items-center gap-1.5 border border-gray-200 text-gray-600 px-3 py-2 rounded-xl hover:bg-gray-50 transition text-xs font-medium"
                    >
                      <Printer size={14} /> Cetak
                    </button>
                    <a
                      href={`https://wa.me/62${o.teleponCustomer.replace(/^0/, "")}?text=${encodeURIComponent(`Yth. ${o.namaCustomer},\n\nTerima kasih telah menggunakan layanan Bahtera marine Service.\n\n📄 Invoice: ${o.nomorInvoice}\n🚢 Kapal: ${o.namaKapal}\n💰 Total: ${formatRp(o.total)}\n✅ Status: LUNAS\n\nSalam,\nBahtera marine Service\n📞 +628214836452`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1.5 bg-green-500 text-white px-3 py-2 rounded-xl hover:bg-green-600 transition text-xs font-semibold"
                    >
                      <MessageCircle size={14} /> WA
                    </a>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* View modal */}
      {viewOrder && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-4">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-900">
                Invoice {viewOrder.nomorInvoice}
              </h3>
              <div className="flex gap-2">
                <button
                  onClick={() => printInvoice(viewOrder)}
                  className="flex items-center gap-1.5 text-sm border border-gray-200 text-gray-600 px-3 py-2 rounded-lg hover:bg-gray-50 transition"
                >
                  <Printer size={14} /> Cetak
                </button>
                <button
                  onClick={() => setViewOrder(null)}
                  className="text-gray-400 hover:text-gray-600 p-1"
                >
                  <X size={20} />
                </button>
              </div>
            </div>
            <div className="p-6">
              {/* Header */}
              <div className="flex justify-between items-start pb-5 border-b border-gray-100 mb-5">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="bg-blue-900 px-2 py-1 rounded text-yellow-400 font-bold text-xs">
                      BKS
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 text-sm">
                        Bahtera marine Service
                      </p>
                      <p className="text-xs text-gray-400">
                        Jl. Pelabuhan trisakti,Jalan Barito Hilir No. 6, Kecamatan Banjarmasin Barat, Kota Banjarmasin, Kalimantan Selatan 
                      </p>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-mono font-bold text-blue-900">
                    {viewOrder.nomorInvoice}
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(
                      viewOrder.tanggal,
                    ).toLocaleDateString("id-ID")}
                  </p>
                  <span className="inline-block bg-green-100 text-green-700 text-xs px-3 py-1 rounded-full font-bold mt-1">
                    LUNAS ·{" "}
                    {viewOrder.metodePembayaran?.toUpperCase()}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-5">
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs font-bold text-gray-400 uppercase mb-2">
                    Tagihan Kepada
                  </p>
                  <p className="font-semibold text-gray-900">
                    {viewOrder.namaCustomer}
                  </p>
                  <p className="text-sm text-gray-600">
                    {viewOrder.namaKapal}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {viewOrder.teleponCustomer}
                  </p>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs font-bold text-gray-400 uppercase mb-2">
                    Dikerjakan Oleh
                  </p>
                  <p className="font-semibold text-gray-900">
                    {viewOrder.namaStaff || "Tim BKS"}
                  </p>
                  {viewOrder.paidAt && (
                    <p className="text-xs text-gray-500 mt-1">
                      Dibayar:{" "}
                      {new Date(
                        viewOrder.paidAt,
                      ).toLocaleString("id-ID")}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-1 mb-4">
                {viewOrder.layanan.map((l) => (
                  <div
                    key={l.id}
                    className="flex items-center justify-between bg-gray-50 px-4 py-2.5 rounded-lg"
                  >
                    <div>
                      <span className="text-sm font-medium text-gray-800">
                        {l.namaLayanan}
                      </span>
                      {l.deskripsi && (
                        <span className="text-xs text-gray-400 ml-2">
                          – {l.deskripsi}
                        </span>
                      )}
                    </div>
                    <span className="text-sm font-semibold text-gray-900 ml-4">
                      {formatRp(l.total)}
                    </span>
                  </div>
                ))}
                {viewOrder.peralatan.map((e) => (
                  <div
                    key={e.id}
                    className="flex items-center justify-between bg-blue-50 px-4 py-2.5 rounded-lg"
                  >
                    <div>
                      <span className="text-sm font-medium text-gray-800">
                        {e.namaAlat}
                      </span>
                      <span className="text-xs text-gray-400 ml-2">
                        ({e.merk})
                      </span>
                    </div>
                    <span className="text-sm font-semibold text-gray-900 ml-4">
                      {formatRp(e.harga)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="bg-blue-50 rounded-xl p-4 space-y-2">
                {[
                  ["Biaya Jasa", viewOrder.biayaJasa],
                  ["Biaya Alat", viewOrder.biayaAlat],
                  ["Subtotal", viewOrder.subtotal],
                  ["PPN 10%", viewOrder.ppn],
                ].map(([label, val]) => (
                  <div
                    key={label as string}
                    className="flex justify-between text-sm text-gray-600"
                  >
                    <span>{label}</span>
                    <span>{formatRp(val as number)}</span>
                  </div>
                ))}
                <div className="flex justify-between font-bold text-blue-900 text-base border-t border-blue-200 pt-2">
                  <span>TOTAL</span>
                  <span>{formatRp(viewOrder.total)}</span>
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100">
              <button
                onClick={() => setViewOrder(null)}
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