import { useState, useEffect } from "react";
import { Link } from "react-router";
import {
  Anchor,
  Phone,
  Mail,
  MapPin,
  CheckCircle,
  Star,
  ChevronRight,
  Wrench,
  Navigation,
  Radio,
  Radar,
  Wind,
  Cpu,
  Compass,
  Satellite,
  MessageCircle,
  Building2,
  QrCode,
  Menu,
  X,
  Clock,
  Shield,
  Award,
  Users,
} from "lucide-react";

const WA_NUMBER = "628214836452";
const WA_LINK = (msg: string) =>
  `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;

const HERO_IMG =
  "https://images.unsplash.com/photo-1530890448995-4d82724f702c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1920&q=80";
const REPAIR_IMG =
  "https://images.unsplash.com/photo-1598193956767-5f45a6307639?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800&q=80";
const GPS_IMG =
  "https://images.unsplash.com/photo-1576725197903-fbd88d473a51?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800&q=80";
const ECHOSOUNDER_IMG =
  "https://images.unsplash.com/photo-1576725198547-2ce386c431fd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800&q=80";
const COMPASS_IMG =
  "https://images.unsplash.com/photo-1505433178243-4eed56f9f3a6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800&q=80";
const HARBOR_IMG =
  "https://images.unsplash.com/photo-1718192220572-99ed0cffb367?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1200&q=80";
const BOAT_IMG =
  "https://images.unsplash.com/photo-1576724876363-7db86ecbc806?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800&q=80";

const NAV_LINKS = [
  "Beranda",
  "Layanan",
  "Peralatan",
  "Tarif",
  "Lokasi",
  "Pembayaran",
  "Kontak",
];

const EQUIPMENT_LIST = [
  {
    name: "GPS navigator",
    icon: Satellite,
    img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQNVDm1NriXvwrrsfhYZ9xbPQv8BXC26VCP8Fmggrw3xQ&s=10",
    desc: "Sistem navigasi GPS canggih untuk penentuan posisi kapal secara akurat. Menampilkan peta digital nautical chart dengan informasi kedalaman dan jalur pelayaran.",
    brands: ["Garmin", "Furuno", "Simrad", "Lowrance"],
    priceDevice: "Rp 8.500.000 – Rp 45.000.000",
    priceInstall: "Rp 1.500.000 - Rp 2.500.000",
    priceKalibrasi: "Rp 750.000",
  },
  {
    name: "Echosounder / Fish Finder",
    icon: Navigation,
    img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRYbBriL50mL9GSZALa0kj1HlxwA6xv67IMnj28iDBPTA&s=10",
    desc: "Perangkat sonar untuk mengukur kedalaman laut dan mendeteksi ikan di bawah kapal. Sangat penting untuk kapal nelayan dan survei hidrografi.",
    brands: ["Furuno", "Garmin", "Hummingbird", "Lowrance"],
    priceDevice: "Rp 12.000.000 – Rp 75.000.000",
    priceInstall: "Rp 2.500.000 - Rp 7.000.000",
    priceKalibrasi: "Rp 1.000.000",
  },
  {
    name: "Radio VHF Marine",
    icon: Radio,
    img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRSCQJ7JRw-cM97b3qGE5bai5z0DjBrpWqc_qDD-XQU3w&s=10",
    desc: "Radio komunikasi maritim VHF (Very High Frequency) untuk komunikasi kapal-ke-kapal dan kapal-ke-darat. Wajib dimiliki setiap kapal sesuai regulasi SOLAS.",
    brands: ["ICOM", "Standard Horizon", "Uniden", "Cobra"],
    priceDevice: "Rp 4.500.000 – Rp 18.000.000",
    priceInstall: "Rp 1.500.000 - Rp 2.000.000",
    priceKalibrasi: "Rp 1.000.000",
  },
  {
    name: "Radio SSB (MF/HF)",
    icon: Radio,
    img: "https://optimapart.com/images/product/98879-OP.SP.RD.003%201.jpg",
    desc: "Radio Single Side Band untuk komunikasi jarak jauh lintas samudera. Mendukung frekuensi MF dan HF untuk komunikasi global antar kapal.",
    brands: ["ICOM", "Furuno", "Sailor", "Codan"],
    priceDevice: "Rp 18.000.000 – Rp 85.000.000",
    priceInstall: "Rp 2.500.000 - Rp 3.000.000",
    priceKalibrasi: "Rp 1.500.000",
  },
  {
    name: "AIS Transponder",
    icon: Satellite,
    img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS3BcMjhBaIRJGAQO7ILQJD_pSfuiBdsdE193shXGAg6w&s=10",
    desc: "Automatic Identification System untuk identifikasi otomatis kapal, posisi, kecepatan, dan arah. Wajib untuk kapal di atas 300 GT sesuai SOLAS Chapter V.",
    brands: ["Vesper", "Furuno", "Garmin", "Simrad"],
    priceDevice: "Rp 22.000.000 – Rp 95.000.000",
    priceInstall: "Rp 1.500.000 - Rp 2.000.000",
    priceKalibrasi: "Rp 2.000.000",
  },
  {
    name: "Wind Speed & Direction",
    icon: Wind,
    img: "https://i.ytimg.com/vi/YURMqHPeYGI/sddefault.jpg?v=5eee37a6",
    desc: "Sensor anemometer untuk mengukur kecepatan dan arah angin secara real-time. Penting untuk keselamatan navigasi dan manajemen stabilitas kapal.",
    brands: ["Furuno", "Garmin", "B&G", "NX2"],
    priceDevice: "Rp 6.500.000 – Rp 35.000.000",
    priceInstall: "Rp 3.000.000 - Rp 7.000.000",
    priceKalibrasi: "Rp 800.000",
  },
  {
    name: "ECDIS",
    icon: Cpu,
    img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSXBvPN9-16buQ24dmo0U2_cZhkAn-gnw_PoZxNvuZoJw&s=10",
    desc: "Electronic Chart Display and Information System – sistem peta elektronik navigasi resmi pengganti peta kertas. Wajib untuk kapal pelayaran internasional.",
    brands: ["Furuno", "JRC", "Kongsberg", "Kelvin Hughes"],
    priceDevice: "Rp 85.000.000 – Rp 250.000.000",
    priceInstall: "Rp 3.000.000 - Rp 5.000.000",
    priceKalibrasi: "Rp 5.000.000",
  },
  {
    name: "Autopilot System",
    icon: Navigation,
    img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcThwfvAMCR6sWXVXSqrapdD7aOLUd1HnhGZ1juDUhNu5g&s=10",
    desc: "Sistem kemudi otomatis untuk menjaga haluan kapal secara presisi tanpa intervensi manual berkelanjutan. Meningkatkan efisiensi bahan bakar dan keselamatan.",
    brands: ["Garmin", "Simrad", "B&G", "Furuno"],
    priceDevice: "Rp 35.000.000 – Rp 180.000.000",
    priceInstall: "Rp 500.000 - Rp 1.000.000",
    priceKalibrasi: "Rp 3.000.000",
  },
  {
    name: "Gyro Compass",
    icon: Compass,
    img: "https://www.lerus.com/media/wysiwyg/blog/gyro.webp",
    desc: "Kompas giroskopik yang memberikan arah north sejati (true north) tanpa dipengaruhi medan magnet. Presisi tinggi untuk navigasi kapal besar.",
    brands: ["Furuno", "JRC", "Kongsberg", "Raytheon Anschutz"],
    priceDevice: "Rp 45.000.000 – Rp 220.000.000",
    priceInstall: "Rp 500.000 - Rp 1.000.000",
    priceKalibrasi: "Rp 4.000.000",
  },
  {
    name: "NAVTEX Receiver",
    icon: Radio,
    img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ3omXy0x-t7x7732PGieIZ1CN90zJ6fDTbkUj7V7cuhQ&s=10",
    desc: "Penerima informasi navigasi dan meteorologi otomatis melalui frekuensi telex radio. Memberikan peringatan cuaca, NAVAREA, dan berita keselamatan maritim.",
    brands: ["Furuno", "JRC", "Samyung", "Standard Horizon"],
    priceDevice: "Rp 8.500.000 – Rp 25.000.000",
    priceInstall: "Rp 300.000 - Rp 500.000",
    priceKalibrasi: "Rp 1.500.000",
  },
  {
    name: "Marine Radar",
    icon: Radar,
    img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQdV-uLwPB0MP4w-pqmukPtP054keeIYdYSyESejlrpEQ&s=10",
    desc: "Radar navigasi kapal untuk deteksi kapal lain, daratan, dan objek berbahaya dalam kondisi kabut, malam, atau cuaca buruk. Tersedia tipe 4kW hingga 25kW.",
    brands: ["Furuno", "Garmin", "Simrad", "JRC"],
    priceDevice: "Rp 65.000.000 – Rp 350.000.000",
    priceInstall: "Rp 300.000 - Rp 500.000",
    priceKalibrasi: "Rp 5.000.000",
  },
  {
    name: "BNWAS",
    icon: Shield,
    img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQoH6q6Py7mtIXTBZQ6f1keC6BaVCcHx7vd3bh1p5vUQg&s",
    desc: "Bridge Navigational Watch Alarm System – sistem alarm yang memastikan perwira jaga tetap waspada di anjungan. Wajib sesuai SOLAS XII untuk kapal internasional.",
    brands: ["Furuno", "JRC", "Jotron", "McMurdo"],
    priceDevice: "Rp 15.000.000 – Rp 55.000.000",
    priceInstall: "Rp 1.500.000 - Rp 3.000.000",
    priceKalibrasi: "Rp 1.000.000",
  },
];

const SERVICES_REPAIR = [
  {
    icon: Wrench,
    name: "Perawatan Rutin",
    desc: "Servis berkala mesin dan sistem kapal",
    rate: "Rp 400.000/jam",
  },
  {
    icon: Cpu,
    name: "Perbaikan Mesin",
    desc: "Diagnosa dan perbaikan mesin kapal",
    rate: "Rp 750.000/jam",
  },
  {
    icon: Shield,
    name: "Perbaikan Lambung",
    desc: "Las, cat, anti-fouling lambung kapal",
    rate: "Rp 600.000/jam",
  },
  {
    icon: Navigation,
    name: "Sistem Listrik",
    desc: "Instalasi dan perbaikan elektrikal kapal",
    rate: "Rp 650.000/jam",
  },
];

const TARIFF_ROWS = [
  {
    layanan: "Instalasi Peralatan Navigasi Dasar",
    durasi: "2–4 jam",
    biaya: "Rp 1.000.000 – Rp 2.000.000",
  },
  {
    layanan: "Instalasi Radar / ECDIS",
    durasi: "6–10 jam",
    biaya: "Rp 4.500.000 – Rp 7.500.000",
  },
  {
    layanan: "Kalibrasi GPS & AIS",
    durasi: "2–3 jam",
    biaya: "Rp 1.500.000 – Rp 2.250.000",
  },
  {
    layanan: "Kalibrasi Radar & Gyro",
    durasi: "3–5 jam",
    biaya: "Rp 2.250.000 – Rp 3.750.000",
  },
  {
    layanan: "Perbaikan Ringan Perangkat",
    durasi: "1–3 jam",
    biaya: "Rp 600.000 – Rp 1.800.000",
  },
  {
    layanan: "Perbaikan Berat / Penggantian Part",
    durasi: "4–8 jam",
    biaya: "Rp 2.400.000 – Rp 4.800.000",
  },
  {
    layanan: "Perawatan Rutin Kapal",
    durasi: "4–8 jam",
    biaya: "Rp 1.600.000 – Rp 3.200.000",
  },
  {
    layanan: "Konsultasi & Survey Teknis",
    durasi: "1–2 jam",
    biaya: "Rp 300.000 – Rp 600.000",
  },
];

const TEAM = [
  {
    name: "budi kurniawan",
    role: "Kepala Teknisi",
    exp: "15 Tahun",
    cert: "Sertifikasi ",
  },
  {
    name: "Ahmad Fauzi",
    role: "Teknisi Senior Navigasi",
    exp: "10 Tahun",
    cert: "Furuno Certified",
  },
  {
    name: "Budi Santoso",
    role: "Teknisi Elektro Kapal",
    exp: "8 Tahun",
    cert: "GMDSS Operator",
  },
  {
    name: "Dedi Kurniawan",
    role: "Teknisi Mekanik",
    exp: "7 Tahun",
    cert: "Diesel Engine Tech",
  },
];

export default function LandingPage() {
  const [navOpen, setNavOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("Beranda");
  const [selectedEquip, setSelectedEquip] = useState<
    number | null
  >(null);

  useEffect(() => {
    const handleScroll = () => {
      const sections = NAV_LINKS.map((n) =>
        document.getElementById(n.toLowerCase()),
      );
      const scrollY = window.scrollY + 100;
      for (let i = sections.length - 1; i >= 0; i--) {
        const el = sections[i];
        if (el && el.offsetTop <= scrollY) {
          setActiveSection(NAV_LINKS[i]);
          break;
        }
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () =>
      window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id.toLowerCase());
    if (el) el.scrollIntoView({ behavior: "smooth" });
    setNavOpen(false);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* WhatsApp floating button */}
      <a
        href={WA_LINK(
          "Halo, saya ingin menanyakan layanan Bahtera marine Service.",
        )}
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-green-500 text-white px-4 py-3 rounded-full shadow-2xl hover:bg-green-600 transition-all hover:scale-105"
      >
        <MessageCircle size={22} fill="white" />
        <span className="font-semibold text-sm">WhatsApp</span>
      </a>

      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-40 bg-blue-950/95 backdrop-blur-md border-b border-blue-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="bg-yellow-400 p-1.5 rounded-lg">
                <Anchor className="text-blue-900" size={22} />
              </div>
              <div>
                <span className="text-white font-bold text-sm leading-tight block">
                  Bahtera marine
                </span>
                <span className="text-blue-300 text-xs leading-tight block">
                  Service & Navigation
                </span>
              </div>
            </div>

            {/* Desktop nav */}
            <div className="hidden lg:flex items-center gap-1">
              {NAV_LINKS.map((link) => (
                <button
                  key={link}
                  onClick={() => scrollTo(link)}
                  className={`px-3 py-2 rounded-lg text-sm transition ${
                    activeSection === link
                      ? "bg-yellow-400 text-blue-900 font-semibold"
                      : "text-blue-200 hover:text-white hover:bg-white/10"
                  }`}
                >
                  {link}
                </button>
              ))}
              <Link
                to="/admin/login"
                className="ml-3 px-4 py-2 bg-yellow-400 text-blue-900 rounded-lg text-sm font-semibold hover:bg-yellow-300 transition"
              >
                Admin
              </Link>
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setNavOpen(!navOpen)}
              className="lg:hidden text-white p-2"
            >
              {navOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {navOpen && (
          <div className="lg:hidden bg-blue-950 border-t border-blue-900 px-4 py-4 space-y-1">
            {NAV_LINKS.map((link) => (
              <button
                key={link}
                onClick={() => scrollTo(link)}
                className="block w-full text-left px-4 py-3 text-blue-200 hover:text-white hover:bg-white/10 rounded-lg transition text-sm"
              >
                {link}
              </button>
            ))}
            <Link
              to="/admin/login"
              className="block mt-3 px-4 py-3 bg-yellow-400 text-blue-900 rounded-lg text-sm font-semibold text-center">
            
            </Link>
          </div>
        )}
      </nav>

      {/* ============ HERO ============ */}
      <section
        id="beranda"
        className="relative min-h-screen flex items-center pt-16"
      >
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${HERO_IMG})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-blue-950/90 via-blue-900/75 to-transparent" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-yellow-400/20 border border-yellow-400/40 text-yellow-300 px-4 py-2 rounded-full text-sm mb-6">
              <Star size={14} fill="currentColor" />
              Teknisi Berpengalaman & Bersertifikat
            </div>
            <h1
              className="text-white mb-4"
              style={{
                fontSize: "2.8rem",
                fontWeight: 700,
                lineHeight: 1.2,
              }}
            >
              Bahtera marine
              <br />
              <span className="text-yellow-400">Service</span>
            </h1>
            <p
              className="text-blue-200 mb-3"
              style={{ fontSize: "1.1rem", lineHeight: 1.7 }}
            >
              Solusi lengkap perawatan kapal & pemasangan alat
              navigasi maritim profesional. Melayani GPS, Radar,
              AIS, ECDIS, Radio VHF/SSB, Autopilot, Gyro
              Compass, BNWAS, NAVTEX, dan lebih banyak lagi.
            </p>
            <p className="text-blue-300 mb-8 text-sm">
              Beroperasi di kalimantan selatan,Pelabuhan
              Trisakti,Barito Hilir, Banjarmasin, Kalimantan
              Selatan, Indonesia
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href={WA_LINK(
                  "Halo, saya ingin konsultasi layanan Bahtera marine Service.",
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 bg-green-500 text-white px-6 py-3 rounded-xl font-semibold hover:bg-green-600 transition shadow-lg"
              >
                <MessageCircle size={20} />
                Konsultasi WhatsApp
              </a>
              <button
                onClick={() => scrollTo("Layanan")}
                className="inline-flex items-center gap-2 bg-white/10 backdrop-blur text-white border border-white/30 px-6 py-3 rounded-xl font-semibold hover:bg-white/20 transition"
              >
                Lihat Layanan <ChevronRight size={18} />
              </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mt-12 max-w-lg">
              {[
                { val: "10+", label: "Kapal Dilayani" },
                { val: "5+", label: "Tahun Pengalaman" },
              ].map((s) => (
                <div
                  key={s.label}
                  className="bg-white/10 backdrop-blur border border-white/20 rounded-xl p-4 text-center"
                >
                  <div
                    className="text-yellow-400 font-bold"
                    style={{ fontSize: "1.4rem" }}
                  >
                    {s.val}
                  </div>
                  <div className="text-blue-200 text-xs mt-1">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 animate-bounce">
          <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center pt-2">
            <div className="w-1 h-3 bg-white/70 rounded-full" />
          </div>
        </div>
      </section>

      {/* ============ MENGAPA KAMI ============ */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              {
                icon: Award,
                title: "Bersertifikat",
                desc: "Teknisi bersertifikasi",
              },
              {
                icon: Clock,
                title: "Respon Cepat",
                desc: "respon yang cepat dalam pelayanan",
              },
              {
                icon: Shield,
                title: "Garansi Kerja",
                desc: "Garansi untuk setiap pengerjaan instalasi dan perbaikan",
              },
              {
                icon: Users,
                title: "Tim Profesional",
                desc: "Tim teknisi berpengalaman >5 tahun di industri maritim",
              },
            ].map((f) => (
              <div
                key={f.title}
                className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-center hover:shadow-md transition"
              >
                <div className="w-12 h-12 bg-blue-900 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <f.icon
                    size={24}
                    className="text-yellow-400"
                  />
                </div>
                <h3
                  className="text-gray-900 mb-2"
                  style={{ fontSize: "0.95rem" }}
                >
                  {f.title}
                </h3>
                <p className="text-gray-500 text-xs leading-relaxed">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ LAYANAN ============ */}
      <section id="layanan" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-blue-700 text-sm font-semibold uppercase tracking-widest">
              Layanan Kami
            </span>
            <h2
              className="text-gray-900 mt-2"
              style={{ fontSize: "2rem", fontWeight: 700 }}
            >
              Solusi Komprehensif untuk Kapal Anda
            </h2>
            <p className="text-gray-500 mt-3 max-w-2xl mx-auto">
              Kami menyediakan layanan perawatan & perbaikan
              kapal serta instalasi lengkap alat navigasi
              maritim profesional
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
            {/* Perbaikan Kapal */}
            <div className="rounded-2xl overflow-hidden shadow-lg border border-gray-100">
              <div className="relative h-52 overflow-hidden">
                <img
                  src={REPAIR_IMG}
                  alt="Perbaikan Kapal"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-blue-900/80 to-transparent" />
                <div className="absolute bottom-4 left-4">
                  <div className="bg-yellow-400 text-blue-900 px-3 py-1 rounded-full text-xs font-bold">
                    Layanan Perbaikan
                  </div>
                </div>
              </div>
              <div className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="bg-blue-100 p-2 rounded-lg">
                    <Wrench
                      size={22}
                      className="text-blue-700"
                    />
                  </div>
                  <h3 className="text-gray-900">
                    Perbaikan & Perawatan Kapal
                  </h3>
                </div>
                <p className="text-gray-500 text-sm mb-5">
                  Layanan perawatan dan perbaikan menyeluruh
                  untuk menjaga performa kapal Anda. Ditangani
                  oleh teknisi mekanik dan elektro
                  berpengalaman.
                </p>
                <div className="space-y-3">
                  {SERVICES_REPAIR.map((s) => (
                    <div
                      key={s.name}
                      className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <s.icon
                          size={18}
                          className="text-blue-700"
                        />
                        <div>
                          <p className="text-sm font-medium text-gray-800">
                            {s.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {s.desc}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-blue-700 whitespace-nowrap ml-2">
                        {s.rate}
                      </span>
                    </div>
                  ))}
                </div>
                <a
                  href={WA_LINK(
                    "Halo, saya ingin menanyakan layanan perbaikan kapal di Bahtera Kelautan Service.",
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 w-full flex items-center justify-center gap-2 bg-green-500 text-white py-3 rounded-xl font-semibold hover:bg-green-600 transition text-sm"
                >
                  <MessageCircle size={18} /> Hubungi via
                  WhatsApp
                </a>
              </div>
            </div>

            {/* Instalasi Navigasi */}
            <div className="rounded-2xl overflow-hidden shadow-lg border border-gray-100">
              <div className="relative h-52 overflow-hidden">
                <img
                  src={GPS_IMG}
                  alt="Alat Navigasi"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-blue-900/80 to-transparent" />
                <div className="absolute bottom-4 left-4">
                  <div className="bg-yellow-400 text-blue-900 px-3 py-1 rounded-full text-xs font-bold">
                    Instalasi Navigasi
                  </div>
                </div>
              </div>
              <div className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="bg-blue-100 p-2 rounded-lg">
                    <Navigation
                      size={22}
                      className="text-blue-700"
                    />
                  </div>
                  <h3 className="text-gray-900">
                    Instalasi Alat Navigasi Kapal
                  </h3>
                </div>
                <p className="text-gray-500 text-sm mb-5">
                  Pemasangan, kalibrasi, dan komisioning lengkap
                  semua jenis peralatan navigasi maritim.
                  Garansi instalasi untuk setiap pekerjaan.
                </p>
                <div className="grid grid-cols-2 gap-2 mb-5">
                  {[
                    "GPS Chartplotter",
                    "Marine Radar",
                    "AIS Transponder",
                    "Radio VHF/SSB",
                    "ECDIS System",
                    "Autopilot",
                    "Gyro Compass",
                    "BNWAS & NAVTEX",
                  ].map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2"
                    >
                      <CheckCircle
                        size={14}
                        className="text-green-500 flex-shrink-0"
                      />
                      <span className="text-xs text-gray-700">
                        {item}
                      </span>
                    </div>
                  ))}
                </div>
                <a
                  href={WA_LINK(
                    "Halo, saya ingin konsultasi pemasangan alat navigasi kapal di Bahtera Kelautan Service.",
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full flex items-center justify-center gap-2 bg-green-500 text-white py-3 rounded-xl font-semibold hover:bg-green-600 transition text-sm"
                >
                  <MessageCircle size={18} /> Konsultasi
                  Sekarang
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ PERALATAN CATALOG ============ */}
      <section
        id="peralatan"
        className="py-20 bg-gradient-to-b from-gray-50 to-white"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-blue-700 text-sm font-semibold uppercase tracking-widest">
              Katalog Alat Navigasi
            </span>
            <h2
              className="text-gray-900 mt-2"
              style={{ fontSize: "2rem", fontWeight: 700 }}
            >
              Peralatan Navigasi Kapal Lengkap
            </h2>
            <p className="text-gray-500 mt-3 max-w-2xl mx-auto">
              Kami menyediakan dan memasang berbagai peralatan
              navigasi maritim
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {EQUIPMENT_LIST.map((eq, i) => (
              <div
                key={eq.name}
                className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-xl transition-all hover:-translate-y-1 cursor-pointer"
                onClick={() =>
                  setSelectedEquip(
                    selectedEquip === i ? null : i,
                  )
                }
              >
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={eq.img}
                    alt={eq.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  <div className="absolute bottom-3 left-3">
                    <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm border border-white/30 px-3 py-1.5 rounded-lg">
                      <eq.icon
                        size={16}
                        className="text-yellow-400"
                      />
                      <span className="text-white font-semibold text-sm">
                        {eq.name}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-5">
                  <p className="text-gray-500 text-xs leading-relaxed mb-4">
                    {eq.desc}
                  </p>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-500">
                        Harga Perangkat
                      </span>
                      <span className="font-semibold text-blue-800">
                        {eq.priceDevice}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-500">
                        Biaya Instalasi
                      </span>
                      <span className="font-semibold text-green-700">
                        {eq.priceInstall}
                      </span>
                    </div>
                    {eq.priceKalibrasi !== "-" && (
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-500">
                          Biaya Kalibrasi
                        </span>
                        <span className="font-semibold text-orange-600">
                          {eq.priceKalibrasi}
                        </span>
                      </div>
                    )}
                  </div>

                  {selectedEquip === i && (
                    <div className="pt-3 border-t border-gray-100">
                      <p className="text-xs text-gray-500 mb-2">
                        Merek tersedia:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {eq.brands.map((b) => (
                          <span
                            key={b}
                            className="bg-blue-50 text-blue-700 text-xs px-2.5 py-1 rounded-full border border-blue-100 font-medium"
                          >
                            {b}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <a
                    href={WA_LINK(
                      `Halo, saya ingin menanyakan tentang ${eq.name} untuk kapal saya. Mohon info lebih lanjut.`,
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 w-full flex items-center justify-center gap-2 bg-blue-900 text-white py-2.5 rounded-xl text-xs font-semibold hover:bg-blue-800 transition"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <MessageCircle size={15} /> Tanyakan via
                    WhatsApp
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ TARIF ============ */}
      <section id="tarif" className="py-20 bg-blue-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-yellow-400 text-sm font-semibold uppercase tracking-widest">
              Harga Transparan
            </span>
            <h2
              className="text-white mt-2"
              style={{ fontSize: "2rem", fontWeight: 700 }}
            >
              Tarif Pengerjaan
            </h2>
            <p className="text-blue-300 mt-3 max-w-2xl mx-auto">
              Harga sudah termasuk biaya tenaga kerja. Harga
              perangkat dihitung terpisah sesuai spesifikasi
              yang dipilih.
            </p>
          </div>

          <div className="bg-white/5 backdrop-blur border border-white/10 rounded-2xl overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="bg-yellow-400/20 border-b border-white/10">
                  <th className="text-left px-6 py-4 text-yellow-300 text-sm font-semibold">
                    Jenis Layanan
                  </th>
                  <th className="text-center px-4 py-4 text-yellow-300 text-sm font-semibold">
                    Estimasi Waktu
                  </th>
                  <th className="text-right px-6 py-4 text-yellow-300 text-sm font-semibold">
                    Biaya Jasa
                  </th>
                </tr>
              </thead>
              <tbody>
                {TARIFF_ROWS.map((row, i) => (
                  <tr
                    key={row.layanan}
                    className={`border-b border-white/5 hover:bg-white/5 transition ${i % 2 === 0 ? "" : "bg-white/3"}`}
                  >
                    <td className="px-6 py-4 text-white text-sm">
                      {row.layanan}
                    </td>
                    <td className="px-4 py-4 text-blue-300 text-sm text-center">
                      {row.durasi}
                    </td>
                    <td className="px-6 py-4 text-yellow-400 text-sm font-semibold text-right">
                      {row.biaya}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 grid md:grid-cols-2 gap-4">
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-sm text-blue-200">
              <strong className="text-yellow-400">
                Catatan:
              </strong>{" "}
              Tarif di atas adalah estimasi biaya jasa
              pengerjaan. Harga perangkat/suku cadang dihitung
              terpisah dan bergantung pada merek serta
              spesifikasi.
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-sm text-blue-200">
              <strong className="text-yellow-400">
                Konsultasi Gratis:
              </strong>{" "}
              Dapatkan estimasi biaya yang lebih akurat dengan
              menghubungi tim kami melalui WhatsApp untuk survey
              kapal Anda.
            </div>
          </div>
        </div>
      </section>

      {/* ============ TIM ============ */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-blue-700 text-sm font-semibold uppercase tracking-widest">
              Tim Kami
            </span>
            <h2
              className="text-gray-900 mt-2"
              style={{ fontSize: "2rem", fontWeight: 700 }}
            >
              Teknisi Profesional Berpengalaman
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {TEAM.map((member) => (
              <div key={member.name} className="text-center">
                <div className="w-20 h-20 mx-auto rounded-2xl bg-blue-900 flex items-center justify-center mb-4 shadow-lg">
                  <span className="text-yellow-400 font-bold text-2xl">
                    {member.name[0]}
                  </span>
                </div>
                <h4
                  className="text-gray-900 font-semibold"
                  style={{ fontSize: "0.9rem" }}
                >
                  {member.name}
                </h4>
                <p className="text-blue-700 text-xs mt-0.5">
                  {member.role}
                </p>
                <div className="flex gap-2 justify-center mt-2">
                  <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full">
                    {member.exp}
                  </span>
                  <span className="bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded-full">
                    {member.cert}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ LOKASI / MAP ============ */}
      <section id="lokasi" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-blue-700 text-sm font-semibold uppercase tracking-widest">
              Lokasi Kami
            </span>
            <h2
              className="text-gray-900 mt-2"
              style={{ fontSize: "2rem", fontWeight: 700 }}
            >
              Temukan Kami
            </h2>
            <p className="text-gray-500 mt-3">
              Kunjungi bengkel kami atau kami siap datang ke
              lokasi kapal Anda
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            <div className="space-y-4">
              {[
                {
                  icon: MapPin,
                  title: "Alamat Utama",
                  text: "Jl. Pelabuhan trisakti,Jalan Barito Hilir No. 16, Kecamatan Banjarmasin Barat, Kota Banjarmasin, Kalimantan Selatan 70119.",
                },
                {
                  icon: Phone,
                  title: "Telepon / WhatsApp",
                  text: "+628214836452",
                },
                {
                  icon: Mail,
                  title: "Email",
                  text: "info@bahteramarineservice@gmail.com",
                },
                {
                  icon: Clock,
                  title: "Jam Operasional",
                  text: "Senin – Sabtu: 07.00 – 16.30 WITA",
                },
              ].map((info) => (
                <div
                  key={info.title}
                  className="flex gap-4 bg-white rounded-xl p-4 shadow-sm border border-gray-100"
                >
                  <div className="bg-blue-100 rounded-lg p-2.5 h-fit">
                    <info.icon
                      size={20}
                      className="text-blue-700"
                    />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 font-medium">
                      {info.title}
                    </p>
                    <p className="text-gray-800 text-sm mt-0.5 whitespace-pre-line">
                      {info.text}
                    </p>
                  </div>
                </div>
              ))}
              <a
                href="https://ul.waze.com/ul?ll=-3.33166680%2C114.55723286&navigate=yes&zoom=17&utm_campaign=default&utm_source=waze_website&utm_medium=lm_share_location"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 w-full bg-blue-900 text-white py-3 rounded-xl font-semibold hover:bg-blue-800 transition text-sm"
              >
                <MapPin size={18} /> Buka di Google Maps
              </a>
            </div>

            <div className="lg:col-span-2">
              <div className="rounded-2xl overflow-hidden shadow-lg border border-gray-200 h-80 lg:h-full min-h-80">
                <iframe
                  src="hhttps://ul.waze.com/ul?ll=-3.33166680%2C114.55723286&navigate=yes&zoom=17&utm_campaign=default&utm_source=waze_website&utm_medium=lm_share_location"
                  width="100%"
                  height="100%"
                  style={{ border: 0, minHeight: 320 }}
                  title="Lokasi Bahtera marine Service"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ PEMBAYARAN ============ */}
      <section id="pembayaran" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-blue-700 text-sm font-semibold uppercase tracking-widest">
              Metode Pembayaran
            </span>
            <h2
              className="text-gray-900 mt-2"
              style={{ fontSize: "2rem", fontWeight: 700 }}
            >
              Pembayaran Mudah & Aman
            </h2>
            <p className="text-gray-500 mt-3 max-w-xl mx-auto">
              Berbagai metode pembayaran tersedia.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {/* QRIS */}
            <div className="border-2 border-blue-900 rounded-2xl p-6 text-center shadow-lg">
              <div className="bg-blue-50 rounded-xl p-4 mb-4 inline-block">
                <QrCode size={40} className="text-blue-900" />
              </div>
              <h3 className="text-gray-900 mb-2">
                Pembayaran QRIS
              </h3>
              <p className="text-gray-500 text-xs mb-4">
                Scan QR Code untuk pembayaran langsung.
                Mendukung semua aplikasi dompet digital &
                m-banking.
              </p>
              <div className="bg-gray-100 rounded-xl p-3 mb-4">
                <img
                  src="https://i.ibb.co.com/0ycm4M43/Whats-App-Image-2026-06-28-at-12-07-12.jpg"
                  alt="QRIS Bahtera marin Service"
                  className="mx-auto rounded-lg"
                  width={160}
                  height={160}
                />
              </div>
              <p className="text-xs text-gray-500">
                QRIS a/n{" "}
                <strong className="text-gray-700">
                  Bahtera marin Service
                </strong>
              </p>
              <div className="mt-3 flex flex-wrap gap-1 justify-center">
                {[
                  "GoPay",
                  "OVO",
                  "Dana",
                  "ShopeePay",
                  "BCA Mobile",
                  "BRImo",
                ].map((app) => (
                  <span
                    key={app}
                    className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-full"
                  >
                    {app}
                  </span>
                ))}
              </div>
            </div>

            {/* BCA */}
            <div className="border border-gray-200 rounded-2xl p-6 text-center shadow-sm hover:shadow-lg transition">
              <div className="bg-blue-700 rounded-xl p-4 mb-4 inline-block">
                <Building2 size={40} className="text-white" />
              </div>
              <h3 className="text-gray-900 mb-2">
                Transfer Bank BCA
              </h3>
              <p className="text-gray-500 text-xs mb-4">
                Transfer langsung ke rekening BCA milik pemilik
                usaha.
              </p>
              <div className="bg-blue-50 rounded-xl p-4 mb-4 text-left space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-500">
                    Bank
                  </span>
                  <span className="font-bold text-blue-900">
                    BCA
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-500">
                    No. Rekening
                  </span>
                  <span className="font-bold text-blue-900 text-lg">
                    1234567890
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-500">
                    Atas Nama
                  </span>
                  <span className="font-semibold text-gray-800">
                    Bahtera marine service
                  </span>
                </div>
              </div>
              <div className="bg-gray-100 rounded-xl p-3">
              </div>
            </div>

            {/* BRI */}
            <div className="border border-gray-200 rounded-2xl p-6 text-center shadow-sm hover:shadow-lg transition">
              <div className="bg-blue-500 rounded-xl p-4 mb-4 inline-block">
                <Building2 size={40} className="text-white" />
              </div>
              <h3 className="text-gray-900 mb-2">
                Transfer Bank BRI
              </h3>
              <p className="text-gray-500 text-xs mb-4">
                Transfer langsung ke rekening BRI milik pemilik
                usaha.
              </p>
              <div className="bg-blue-50 rounded-xl p-4 mb-4 text-left space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-500">
                    Bank
                  </span>
                  <span className="font-bold text-blue-600">
                    BRI
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-500">
                    No. Rekening
                  </span>
                  <span className="font-bold text-blue-600 text-lg">
                    009801234567
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-500">
                    Atas Nama
                  </span>
                  <span className="font-semibold text-gray-800">
                    Bahtera marine servise 
                  </span>
                </div>
              </div>
              <div className="bg-gray-100 rounded-xl p-3">
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ KONTAK / CTA ============ */}
      <section
        id="kontak"
        className="py-20"
        style={{
          background:
            "linear-gradient(135deg, #0A2547 0%, #0D47A1 100%)",
        }}
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="bg-yellow-400 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
            <Anchor size={32} className="text-blue-900" />
          </div>
          <h2
            className="text-white mb-4"
            style={{ fontSize: "2rem", fontWeight: 700 }}
          >
            Siap Melayani Kapal Anda
          </h2>
          <p className="text-blue-200 mb-8 max-w-2xl mx-auto">
            Hubungi kami sekarang untuk konsultasi gratis. Tim
            teknisi kami siap memberikan solusi terbaik untuk
            kebutuhan navigasi dan perawatan kapal Anda.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <a
              href={WA_LINK(
                "Halo Bahtera Kelautan Service, saya ingin konsultasi mengenai layanan navigasi kapal.",
              )}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-3 bg-green-500 text-white px-8 py-4 rounded-2xl font-bold hover:bg-green-600 transition shadow-xl text-lg"
            >
              <MessageCircle size={26} fill="white" />
              Chat WhatsApp Sekarang
            </a>
            <a
              href="tel:+628214836452"
              className="inline-flex items-center gap-3 bg-white/10 border border-white/30 text-white px-8 py-4 rounded-2xl font-bold hover:bg-white/20 transition text-lg"
            >
              <Phone size={22} />
              +628214836452
            </a>
          </div>
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                icon: Phone,
                label: "Telepon & WhatsApp",
                val: "+628214836452",
              },
              {
                icon: Mail,
                label: "Email",
                val:"bahteramarineservice @gmail.com",
              },
              {
                icon: MapPin,
                label: "Lokasi",
                val: "Jl. Pelabuhan trisakti,Jalan Barito Hilir No. 16, Kecamatan Banjarmasin Barat, Kota Banjarmasin, Kalimantan Selatan",
              },
            ].map((c) => (
              <div
                key={c.label}
                className="flex items-center gap-3 bg-white/10 rounded-xl px-4 py-3"
              >
                <c.icon
                  size={18}
                  className="text-yellow-400 flex-shrink-0"
                />
                <div className="text-left">
                  <p className="text-blue-300 text-xs">
                    {c.label}
                  </p>
                  <p className="text-white text-sm font-medium">
                    {c.val}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ FOOTER ============ */}
      <footer className="bg-blue-950 text-blue-300 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-10">
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-yellow-400 p-2 rounded-lg">
                  <Anchor size={20} className="text-blue-900" />
                </div>
                <div>
                  <p className="text-white font-bold">
                    Bahtera marine Service
                  </p>
                  <p className="text-blue-400 text-xs">
                    Maritime Navigation & Repair
                  </p>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-blue-400">
                Solusi profesional perawatan kapal dan instalasi
                alat navigasi maritim. Melayani seluruh armada
                kapal Indonesia dengan teknisi bersertifikat dan
                bergaransi.
              </p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4 text-sm">
                Layanan
              </h4>
              <ul className="space-y-2 text-sm">
                {[
                  "Instalasi GPS & AIS",
                  "Marine Radar",
                  "Radio VHF & SSB",
                  "ECDIS & Autopilot",
                  "Perbaikan Kapal",
                  "BNWAS & NAVTEX",
                ].map((s) => (
                  <li key={s}>
                    <button
                      onClick={() => scrollTo("Peralatan")}
                      className="hover:text-white transition text-left"
                    >
                      {s}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4 text-sm">
                Kontak
              </h4>
              <ul className="space-y-3 text-sm">
                <li className="flex gap-2">
                  <Phone
                    size={14}
                    className="flex-shrink-0 mt-0.5"
                  />{" "}
                  +628214836452
                </li>
                <li className="flex gap-2">
                  <Mail
                    size={14}
                    className="flex-shrink-0 mt-0.5"
                  />{" "}
                  info bahteramarineservice@gmail.com
                </li>
                <li className="flex gap-2">
                  <MapPin
                    size={14}
                    className="flex-shrink-0 mt-0.5"
                  />{" "}
Jl. Pelabuhan trisakti,Jalan Barito Hilir No. 16, Kecamatan Banjarmasin Barat, Kota Banjarmasin, Kalimantan Selatan
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-blue-900 pt-6 flex flex-col md:flex-row justify-between items-center gap-3">
            <p className="text-xs">
              © 2026 Bahtera marine Service. 
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}