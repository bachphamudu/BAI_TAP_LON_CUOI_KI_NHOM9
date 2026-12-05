import { useEffect, useState } from 'react';
import { X, DoorOpen } from 'lucide-react';
import axiosClient from '../api/axiosClient';

const RoomFormModal = ({ room, onClose, onSaved }) => {
  const isEdit = Boolean(room);

  const [formData, setFormData] = useState({
    roomNumber: '',
    block: 'Dãy A',
    price: '',
    area: '',
    status: 'Trống',
    currentElec: 0,
    currentWater: 0,
    description: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (room) {
      setFormData({
        roomNumber: room.roomNumber || '',
        block: room.block || 'Dãy A',
        price: room.price ?? '',
        area: room.area ?? '',
        status: room.status || 'Trống',
        currentElec: room.currentElec ?? 0,
        currentWater: room.currentWater ?? 0,
        description: room.description || ''
      });
    }
  }, [room]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        ...formData,
        roomNumber: formData.roomNumber.trim(),
        block: formData.block.trim() || 'Dãy A',
        price: Number(formData.price),
        area: Number(formData.area),
        currentElec: Number(formData.currentElec),
        currentWater: Number(formData.currentWater)
      };

      if (isEdit) {
        await axiosClient.put(`/rooms/${room._id}`, payload);
      } else {
        await axiosClient.post('/rooms', payload);
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Lưu thông tin phòng thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-bold">
            <DoorOpen className="w-5 h-5" />
            <span>{isEdit ? `Chỉnh sửa phòng ${room.roomNumber}` : 'Thêm phòng trọ mới'}</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[85vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm border border-red-200">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Số phòng *</label>
              <input
                type="text"
                required
                placeholder="VD: P101"
                value={formData.roomNumber}
                onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Dãy / Khu vực</label>
              <input
                type="text"
                placeholder="VD: Dãy A"
                value={formData.block}
                onChange={(e) => setFormData({ ...formData, block: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Giá thuê (VNĐ/tháng) *</label>
              <input
                type="number"
                required
                min="0"
                step="50000"
                placeholder="2500000"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Diện tích (m²) *</label>
              <input
                type="number"
                required
                min="1"
                placeholder="25"
                value={formData.area}
                onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Trạng thái phòng</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-700 text-sm"
              >
                <option value="Trống">Trống</option>
                <option value="Đang thuê">Đang thuê</option>
                <option value="Đang sửa">Đang sửa</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-sm font-medium mb-1">Số điện đầu</label>
                <input
                  type="number"
                  min="0"
                  value={formData.currentElec}
                  onChange={(e) => setFormData({ ...formData, currentElec: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-700 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Số nước đầu</label>
                <input
                  type="number"
                  min="0"
                  value={formData.currentWater}
                  onChange={(e) => setFormData({ ...formData, currentWater: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-700 text-sm"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Mô tả tiện ích phòng</label>
            <textarea
              rows={3}
              placeholder="Điều hòa, nóng lạnh, gác xép, khép kín..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-50"
            >
              {loading ? 'Đang lưu...' : isEdit ? 'Cập nhật phòng' : 'Thêm phòng'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RoomFormModal;