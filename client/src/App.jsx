
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ContractsManagePage from './pages/landlord/ContractsManagePage';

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
      </Routes>
    </BrowserRouter>
  );
}

export default App;
