import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import MainLayout from './layouts/MainLayout';
import LandlordLayout from './layouts/LandlordLayout';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import RepairsManagePage from './pages/landlord/RepairsManagePage';
import TenantPortalPage from './pages/tenant/TenantPortalPage';
import RoomsManagePage from './pages/RoomsManagePage';
import NotFoundPage from './pages/NotFoundPage';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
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
              <Route path="*" element={<NotFoundPage />} />
            </Route>

            <Route
              path="/landlord"
              element={
                <ProtectedRoute allowedRoles={['landlord']}>
                  <LandlordLayout />
                </ProtectedRoute>
              }
            >
              <Route
                path="rooms"
                element={
                  <div className="p-6 bg-white dark:bg-slate-800 rounded-xl">
                    Quản lý phòng & Khách hẹn
                  </div>
                }
              />
              <Route path="repairs" element={<RepairsManagePage />} />
              <Route index element={<Navigate to="/landlord/rooms" replace />} />
              <Route path="rooms" element={<RoomsManagePage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;