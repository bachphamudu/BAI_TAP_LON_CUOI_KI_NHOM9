import { Routes, Route, Navigate } from 'react-router-dom';

import ContractsManagePage from './pages/landlord/ContractsManagePage';
import DashboardPage from './pages/landlord/DashboardPage';
import ContractPrintPage from './pages/landlord/ContractPrintPage';

function App() {
  return (
    <Routes>

      {/* Trang mặc định */}
      <Route
        path="/"
        element={<Navigate to="/landlord/contracts" replace />}
      />

      {/* Trang quản lý hợp đồng */}
      <Route
        path="/landlord/contracts"
        element={<ContractsManagePage />}
      />

      {/* Trang Dashboard */}
      <Route
        path="/landlord/dashboard"
        element={<DashboardPage />}
      />

      {/* Trang in hợp đồng riêng */}
      <Route
        path="/landlord/contracts/print"
        element={<ContractPrintPage />}
      />

      {/* Đường dẫn không tồn tại */}
      <Route
        path="*"
        element={<Navigate to="/landlord/contracts" replace />}
      />

    </Routes>
  );
}

export default App;