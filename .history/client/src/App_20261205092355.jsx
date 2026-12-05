import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import MainLayout from './layouts/MainLayout';
import LandlordLayout from './layouts/LandlordLayout';
import ProtectedRoute from './components/ProtectedRoute';

// Pages của Thành viên 1 (Hoàn thiện)
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import RoomsManagePage from './pages/RoomsManagePage';
import ComingSoonPage from './pages/ComingSoonPage';
import NotFoundPage from './pages/NotFoundPage';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Nhóm route giao diện chung (Khách & Người dùng đã đăng nhập) */}
            <Route element={<MainLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* TV2: Thay thế bằng trang Hồ sơ & Phòng của tôi */}
              <Route
                path="/tenant"
                element={
                  <ProtectedRoute allowedRoles={['tenant']}>
                    <ComingSoonPage title="Phòng trọ & Hợp đồng của tôi" owner="Thành viên 2" />
                  </ProtectedRoute>
                }
              />

              {/* TV4: Thay thế bằng trang Bảng tin thông báo */}
              <Route
                path="/notifications"
                element={
                  <ProtectedRoute allowedRoles={['landlord', 'tenant']}>
                    <ComingSoonPage title="Bảng tin & Thông báo chung" owner="Thành viên 4" />
                  </ProtectedRoute>
                }
              />

              {/* Bắt mọi đường dẫn sai */}
              <Route path="*" element={<NotFoundPage />} />
            </Route>

            {/* Nhóm route dành riêng cho Chủ trọ */}
            <Route
              path="/landlord"
              element={
                <ProtectedRoute allowedRoles={['landlord']}>
                  <LandlordLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/landlord/rooms" replace />} />
              <Route path="rooms" element={<RoomsManagePage />} />

              {/* TV2: Thay thế bằng trang Quản lý hợp đồng */}
              <Route
                path="contracts"
                element={<ComingSoonPage title="Quản lý hợp đồng thuê" owner="Thành viên 2" />}
              />

              {/* TV3: Thay thế bằng trang Chốt điện nước & Quản lý hóa đơn */}
              <Route
                path="utilities"
                element={<ComingSoonPage title="Chốt chỉ số điện nước" owner="Thành viên 3" />}
              />
              <Route
                path="invoices"
                element={<ComingSoonPage title="Quản lý hóa đơn hàng tháng" owner="Thành viên 3" />}
              />

              {/* TV4: Thay thế bằng trang Thống kê doanh thu & Yêu cầu sửa chữa */}
              <Route
                path="dashboard"
                element={<ComingSoonPage title="Thống kê doanh thu & Trạng thái phòng" owner="Thành viên 4" />}
              />
              <Route
                path="repairs"
                element={<ComingSoonPage title="Quản lý yêu cầu sửa chữa" owner="Thành viên 4" />}
              />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;