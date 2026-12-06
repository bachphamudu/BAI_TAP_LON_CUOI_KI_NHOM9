import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import MainLayout from './layouts/MainLayout';
import LandlordLayout from './layouts/LandlordLayout';
import ProtectedRoute from './components/ProtectedRoute';
import LoginNoticePopup from './components/LoginNoticePopup';

import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import NotificationsPage from './pages/NotificationsPage';
import RoomsManagePage from './pages/RoomsManagePage';
import NotFoundPage from './pages/NotFoundPage';
import TenantPortalPage from './pages/tenant/TenantPortalPage';
import ProfilePage from './pages/tenant/ProfilePage';
import DashboardPage from './pages/landlord/DashboardPage';
import ContractsManagePage from './pages/landlord/ContractsManagePage';
import ContractPrintPage from './pages/landlord/ContractPrintPage';
import UtilitiesBulkPage from './pages/landlord/UtilitiesBulkPage';
import InvoicesManagePage from './pages/landlord/InvoicesManagePage';
import RepairsManagePage from './pages/landlord/RepairsManagePage';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Routes>
          {/* ===== Khu vực công khai + người thuê ===== */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route
              path="/tenant"
              element={
                <ProtectedRoute allowedRoles={['tenant']}>
                  <TenantPortalPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/tenant/profile"
              element={
                <ProtectedRoute allowedRoles={['tenant']}>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />

            {/* Navbar + menu chủ trọ đều trỏ tới /notifications */}
            <Route
              path="/notifications"
              element={
                <ProtectedRoute allowedRoles={['landlord', 'tenant']}>
                  <NotificationsPage />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Trang in hợp đồng: không dùng sidebar nên đặt ngoài LandlordLayout.
              Phải khai báo đúng /landlord/contracts/print vì ContractsManagePage navigate tới đường dẫn này */}
          <Route
            path="/landlord/contracts/print"
            element={
              <ProtectedRoute allowedRoles={['landlord']}>
                <ContractPrintPage />
              </ProtectedRoute>
            }
          />

          {/* ===== Khu vực chủ trọ: path con khớp với menu trong LandlordLayout ===== */}
          <Route
            path="/landlord"
            element={
              <ProtectedRoute allowedRoles={['landlord']}>
                <LandlordLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/landlord/rooms" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="rooms" element={<RoomsManagePage />} />
            <Route path="contracts" element={<ContractsManagePage />} />
            <Route path="utilities" element={<UtilitiesBulkPage />} />
            <Route path="invoices" element={<InvoicesManagePage />} />
            <Route path="repairs" element={<RepairsManagePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>

        {/* Pop-up thông báo hiện sau khi đăng nhập, ở mọi trang */}
        <LoginNoticePopup />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;