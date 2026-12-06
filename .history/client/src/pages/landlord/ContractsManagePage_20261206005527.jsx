import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosClient from '../../api/axiosClient';
import ConfirmModal from '../../components/ConfirmModal';

const ContractsManagePage = () => {
  const navigate = useNavigate();

  const [contracts, setContracts] = useState([]);
  const [vacantRooms, setVacantRooms] = useState([]);
  const [tenants, setTenants] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Pop-up xác nhận kết thúc hợp đồng: lưu hợp đồng đang chờ xác nhận (null = đóng)
  const [terminateTarget, setTerminateTarget] = useState(null);
  const [terminating, setTerminating] = useState(false);

  const [form, setForm] = useState({
    roomId: '',
    tenantId: '',
    startDate: '',
    endDate: '',
    deposit: ''
  });

  const formatMoney = (amount) => {
    return Number(amount || 0).toLocaleString('vi-VN') + ' đ';
  };

  // Tải dữ liệu từ Backend
  const loadData = async () => {
    try {
      setLoading(true);
      setError('');

      const [contractRes, roomRes, tenantRes] = await Promise.all([
        axiosClient.get('/contracts'),
        axiosClient.get('/rooms/available'),
        axiosClient.get('/auth/tenants')
      ]);

      setContracts(contractRes.data.data || []);
      setVacantRooms(roomRes.data.data || []);
      setTenants(tenantRes.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Không thể tải dữ liệu. Vui lòng kiểm tra kết nối.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Cập nhật form
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // Tạo hợp đồng
  const handleCreate = async (e) => {
    e.preventDefault();

    setError('');
    setSuccess('');

    if (
      !form.roomId ||
      !form.tenantId ||
      !form.startDate ||
      !form.endDate ||
      !form.deposit
    ) {
      setError('Vui lòng nhập đầy đủ thông tin hợp đồng.');
      return;
    }

    if (new Date(form.endDate) <= new Date(form.startDate)) {
      setError('Ngày kết thúc phải sau ngày bắt đầu.');
      return;
    }

    if (Number(form.deposit) <= 0) {
      setError('Tiền cọc phải lớn hơn 0.');
      return;
    }

    try {
      await axiosClient.post('/contracts', {
        roomId: form.roomId,
        tenantId: form.tenantId,
        startDate: form.startDate,
        endDate: form.endDate,
        deposit: Number(form.deposit)
      });

      setSuccess('Tạo hợp đồng thành công!');

      setForm({
        roomId: '',
        tenantId: '',
        startDate: '',
        endDate: '',
        deposit: ''
      });

      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Không thể tạo hợp đồng.'
      );
    }
  };

  // Bấm "Kết thúc HĐ" chỉ mở pop-up xác nhận, chưa gọi API
  const handleTerminate = (contract) => {
    setTerminateTarget(contract);
  };

  const closeTerminateModal = () => {
    if (terminating) return;
    setTerminateTarget(null);
  };

  // Bấm nút xác nhận trong pop-up mới thực sự kết thúc hợp đồng
  const handleConfirmTerminate = async () => {
    if (!terminateTarget) return;

    setError('');
    setSuccess('');

    try {
      setTerminating(true);
      await axiosClient.patch(`/contracts/${terminateTarget._id}/terminate`);

      setSuccess('Kết thúc hợp đồng thành công!');
      setTerminateTarget(null);

      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Không thể kết thúc hợp đồng.'
      );
      setTerminateTarget(null);
    } finally {
      setTerminating(false);
    }
  };

  // Mở trang in hợp đồng riêng
  const handlePrintContract = (contract) => {
    navigate('/landlord/contracts/print', {
      state: { contract }
    });
  };

  if (loading) {
    return (
      <div className="p-6 text-center text-gray-600">
        Đang tải dữ liệu...
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4">

      <h1 className="text-2xl font-bold text-gray-800">
        Quản lý hợp đồng thuê phòng
      </h1>

      {/* Thông báo */}
      {error && (
        <div className="rounded-lg bg-red-100 p-3 text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg bg-green-100 p-3 text-green-700">
          {success}
        </div>
      )}

      {/* Form tạo hợp đồng */}
      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-xl bg-white p-5 shadow-sm"
      >
        <h2 className="text-lg font-bold text-gray-800">
          Tạo hợp đồng mới
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">

          <div>
            <label className="mb-1 block text-sm font-medium">
              Phòng trống
            </label>

            <select
              name="roomId"
              value={form.roomId}
              onChange={handleChange}
              className="w-full rounded-lg border p-2"
            >
              <option value="">-- Chọn phòng --</option>

              {vacantRooms.map((room) => (
                <option key={room._id} value={room._id}>
                  {room.roomNumber} - {room.block} - {formatMoney(room.price)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Người thuê
            </label>

            <select
              name="tenantId"
              value={form.tenantId}
              onChange={handleChange}
              className="w-full rounded-lg border p-2"
            >
              <option value="">-- Chọn người thuê --</option>

              {tenants.map((tenant) => (
                <option key={tenant._id} value={tenant._id}>
                  {tenant.fullName} - {tenant.email} - {tenant.phone}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Ngày bắt đầu
            </label>

            <input
              type="date"
              name="startDate"
              value={form.startDate}
              onChange={handleChange}
              className="w-full rounded-lg border p-2"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Ngày kết thúc
            </label>

            <input
              type="date"
              name="endDate"
              value={form.endDate}
              onChange={handleChange}
              className="w-full rounded-lg border p-2"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Tiền đặt cọc (VNĐ)
            </label>

            <input
              type="number"
              name="deposit"
              min="1"
              value={form.deposit}
              onChange={handleChange}
              placeholder="Ví dụ: 3000000"
              className="w-full rounded-lg border p-2"
            />
          </div>

        </div>

        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-5 py-2 font-medium text-white hover:bg-blue-700"
        >
          Ký hợp đồng
        </button>
      </form>

      {/* Bảng hợp đồng */}
      <div className="overflow-x-auto rounded-xl bg-white shadow-sm">

        <h2 className="p-5 text-lg font-bold text-gray-800">
          Danh sách hợp đồng
        </h2>

        <table className="w-full border-collapse text-left text-sm">

          <thead className="bg-gray-100">
            <tr>
              <th className="p-3">Phòng</th>
              <th className="p-3">Người thuê</th>
              <th className="p-3">Thời hạn</th>
              <th className="p-3">Tiền cọc</th>
              <th className="p-3">Trạng thái</th>
              <th className="p-3">Thao tác</th>
            </tr>
          </thead>

          <tbody>
            {contracts.length === 0 ? (
              <tr>
                <td colSpan="6" className="p-5 text-center text-gray-500">
                  Chưa có hợp đồng nào.
                </td>
              </tr>
            ) : (
              contracts.map((contract) => (
                <tr key={contract._id} className="border-t">

                  <td className="p-3 font-semibold">
                    {contract.room?.roomNumber || 'Không có dữ liệu'}
                  </td>

                  <td className="p-3">
                    {contract.tenant?.fullName || 'Không có dữ liệu'}
                  </td>

                  <td className="p-3">
                    {new Date(contract.startDate).toLocaleDateString('vi-VN')}
                    {' - '}
                    {new Date(contract.endDate).toLocaleDateString('vi-VN')}
                  </td>

                  <td className="p-3">
                    {formatMoney(contract.deposit)}
                  </td>

                  <td className="p-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        contract.status === 'Hiệu lực'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-200 text-gray-700'
                      }`}
                    >
                      {contract.status}
                    </span>
                  </td>

                  {/* Thao tác */}
                  <td className="p-3">
                    <div className="flex flex-wrap gap-2">

                      <button
                        type="button"
                        onClick={() => handlePrintContract(contract)}
                        className="rounded bg-blue-600 px-3 py-1 text-white hover:bg-blue-700"
                      >
                        In hợp đồng
                      </button>

                      {contract.status === 'Hiệu lực' && (
                        <button
                          type="button"
                          onClick={() => handleTerminate(contract)}
                          className="rounded bg-red-600 px-3 py-1 text-white hover:bg-red-700"
                        >
                          Kết thúc HĐ
                        </button>
                      )}

                    </div>
                  </td>

                </tr>
              ))
            )}
          </tbody>

        </table>
      </div>

      <ConfirmModal
        isOpen={!!terminateTarget}
        title="Kết thúc hợp đồng"
        message={`Bạn có chắc chắn muốn kết thúc hợp đồng phòng ${terminateTarget?.room?.roomNumber || ''} của ${terminateTarget?.tenant?.fullName || 'người thuê'}? Phòng sẽ chuyển về trạng thái Trống và người thuê sẽ mất quyền xem thông báo.`}
        confirmText="Kết thúc"
        cancelText="Hủy"
        loadingText="Đang xử lý..."
        loading={terminating}
        onConfirm={handleConfirmTerminate}
        onCancel={closeTerminateModal}
      />

    </div>
  );
};

export default ContractsManagePage;