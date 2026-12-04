import { useLocation, useNavigate } from 'react-router-dom';
import ContractPrint from './ContractPrint';

const ContractPrintPage = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const contract = location.state?.contract;

  // Kiểm tra dữ liệu hợp đồng
  if (!contract) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-4">
        <h2 className="text-xl font-bold text-red-600">
          Không tìm thấy thông tin hợp đồng!
        </h2>

        <p className="text-gray-600">
          Vui lòng quay lại trang quản lý hợp đồng và chọn hợp đồng cần in.
        </p>

        <button
          type="button"
          onClick={() => navigate('/landlord/contracts')}
          className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
        >
          Quay lại quản lý hợp đồng
        </button>
      </div>
    );
  }

  return (
    <ContractPrint
      contract={contract}
      onClose={() => navigate('/landlord/contracts')}
    />
  );
};

export default ContractPrintPage;