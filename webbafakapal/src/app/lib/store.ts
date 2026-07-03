import type {
  Staff,
  Customer,
  WorkOrder,
  AlatRusak,
  Pengeluaran,
} from "./types";

const KEYS = {
  STAFF: "bks_staff",
  CUSTOMERS: "bks_customers",
  WORK_ORDERS: "bks_work_orders",
  ALAT_RUSAK: "bks_alat_rusak",
  PENGELUARAN: "bks_pengeluaran",
  INITIALIZED: "bks_v2",
  AUTH: "bks_auth",
};

function get<T>(key: string, def: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : def;
  } catch {
    return def;
  }
}
function set<T>(key: string, val: T) {
  localStorage.setItem(key, JSON.stringify(val));
}

export const uid = () =>
  Math.random().toString(36).slice(2, 10);
export const invoiceNo = () =>
  `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
export const formatRp = (n: number) =>
  "Rp " + n.toLocaleString("id-ID");
export const today = () =>
  new Date().toISOString().split("T")[0];

export function initStore() {
  if (localStorage.getItem(KEYS.INITIALIZED)) return;
  // Mulai dengan data kosong
  set(KEYS.STAFF, [] as Staff[]);
  set(KEYS.CUSTOMERS, [] as Customer[]);
  set(KEYS.WORK_ORDERS, [] as WorkOrder[]);
  set(KEYS.ALAT_RUSAK, [] as AlatRusak[]);
  set(KEYS.PENGELUARAN, [] as Pengeluaran[]);
  localStorage.setItem(KEYS.INITIALIZED, "1");
}

export const store = {
  login(pw: string) {
    if (pw === "Marine@2026") {
      localStorage.setItem(KEYS.AUTH, "1");
      return true;
    }
    return false;
  },
  logout() {
    localStorage.removeItem(KEYS.AUTH);
  },
  isAuth() {
    return localStorage.getItem(KEYS.AUTH) === "1";
  },

  getStaff: () => get<Staff[]>(KEYS.STAFF, []),
  saveStaff: (d: Staff[]) => set(KEYS.STAFF, d),

  getCustomers: () => get<Customer[]>(KEYS.CUSTOMERS, []),
  saveCustomers: (d: Customer[]) => set(KEYS.CUSTOMERS, d),

  getWorkOrders: () => get<WorkOrder[]>(KEYS.WORK_ORDERS, []),
  saveWorkOrders: (d: WorkOrder[]) =>
    set(KEYS.WORK_ORDERS, d),

  getAlatRusak: () => get<AlatRusak[]>(KEYS.ALAT_RUSAK, []),
  saveAlatRusak: (d: AlatRusak[]) =>
    set(KEYS.ALAT_RUSAK, d),

  getPengeluaran: () =>
    get<Pengeluaran[]>(KEYS.PENGELUARAN, []),
  savePengeluaran: (d: Pengeluaran[]) =>
    set(KEYS.PENGELUARAN, d),
};
