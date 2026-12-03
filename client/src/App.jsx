
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom';

import ContractsManagePage from './pages/landlord/ContractsManagePage';
import DashboardPage from './pages/landlord/DashboardPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<Navigate to="/landlord/contracts" replace />}
        />

        <Route
          path="/landlord/contracts"
          element={<ContractsManagePage />}
        />

        <Route
          path="/landlord/dashboard"
          element={<DashboardPage />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
