import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { initStore, store } from './lib/store';
import LandingPage from './components/LandingPage';
import AdminLogin from './components/AdminLogin';
import AdminLayout from './components/AdminLayout';
import Overview from './components/admin/Overview';
import StaffPage from './components/admin/StaffPage';
import CustomersPage from './components/admin/CustomersPage';
import TransactionPage from './components/admin/TransactionPage';
import FinancePage from './components/admin/FinancePage';
import DamagedPage from './components/admin/DamagedPage';
import InvoicePage from './components/admin/InvoicePage';

function Gated({ children }: { children: React.ReactNode }) {
  return store.isAuth() ? <>{children}</> : <Navigate to="/admin/login" replace />;
}

export default function App() {
  useEffect(() => { initStore(); }, []);
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<Gated><AdminLayout /></Gated>}>
          <Route index element={<Overview />} />
          <Route path="staff" element={<StaffPage />} />
          <Route path="customers" element={<CustomersPage />} />
          <Route path="transactions" element={<TransactionPage />} />
          <Route path="finance" element={<FinancePage />} />
          <Route path="damaged" element={<DamagedPage />} />
          <Route path="invoices" element={<InvoicePage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
