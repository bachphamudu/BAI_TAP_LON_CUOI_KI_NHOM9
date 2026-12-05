import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, UserCheck, CalendarClock, DoorOpen } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import RoomFormModal from '../components/RoomFormModal';
import TenantProfileModal from '../components/TenantProfileModal';
import ConfirmModal from '../components/ConfirmModal';

const STATUS_BADGES = {
  'Trống': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  'Đang thuê': 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  'Đang sửa': 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300'
};

const RoomsManagePage = () => {
  const [rooms, setRooms] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState('');

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [viewingTenantRoomId, setViewingTenantRoomId] = useState(null);

  // State quản lý pop-up xác nhận xóa
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    type: null, // 'room' | 'inquiry'
    target: null,
    title: '',
    message: '',
    loading: false
  });

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [roomsRes, inquiriesRes] = await Promise.all([
        axiosClient.get('/rooms', { params: { limit: 100 } }),
        axiosClient.get('/rooms/inquiries/all')
      ]);
      setRooms(roomsRes.data.data || []);
      setInquiries(inquiriesRes.data.data || []);
    } catch (error) {
      console.error('Lỗi tải dữ liệu quản lý phòng:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const openDeleteRoomConfirm = (room) => {
    setActionError('');
    setConfirmState({
      isOpen: true,
      type: 'room',
      target: room,
      title: `Xóa phòng ${room.roomNumber}`,
      message: `Bạn có chắc chắn muốn xóa phòng ${room.roomNumber} (${room.block}) khỏi hệ thống không? Hành động này không thể hoàn tác.`,
      loading: false
    });
  };

  const openDeleteInquiryConfirm = (inquiry) => {
    setActionError('');
    setConfirmState({
      isOpen: true,
      type: 'inquiry',
      target: inquiry,
      title: 'Xóa lịch hẹn xem phòng',
      message: `Xác nhận xóa lịch hẹn của khách "${inquiry.fullName}" (SĐT: ${inquiry.phone})?`,
      loading: false
    });
  };

  const closeConfirmModal = () => {
    if (confirmState.loading) return;
    setConfirmState((prev) => ({ ...prev, isOpen: false }));
  };

  const handleConfirmDelete = async () => {
    setConfirmState((prev) => ({ ...prev, loading: true }));
    try {
      if (confirmState.type === 'room') {
        await axiosClient.delete(`/rooms/${confirmState.target._id}`);
        setRooms((prev) => prev.filter((r) => r._id !== confirmState.target._id));
      } else if (confirmState.type === 'inquiry') {
        await axiosClient.delete(`/rooms/inquiries/${confirmState.target._id}`);
        setInquiries((prev) => prev.filter((item) => item._id !== confirmState.target._id));
      }
      setConfirmState({
        isOpen: false,
        type: null,
        target: null,
        title: '',
        message: '',
        loading: false
      });
    } catch (error) {
      setActionError(error.response?.data?.message || 'Thao tác xóa thất bại');
      setConfirmState((prev) => ({ ...prev, isOpen: false, loading: false }));
    }
  };

  return (
    <div className="space-y-6">
      {actionError && (
        <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-300 text-sm border border-red-200 dark:border-red-800 flex items-center justify-between">
          <span>{actionError}</span>
          <button onClick={() => setActionError('')} className="font-bold px-2">
            ×
          </button>
        </div>
      )}

      {/* Khu vực 1: Quản lý danh sách phòng */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2">
            <DoorOpen className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h1 className="text-xl font-bold">Danh sách phòng trọ ({rooms.length})</h1>
          </div>

          <button
            onClick={() => {
              setEditingRoom(null);
              setFormModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm phòng mới</span>
          </button>
        </div>

        {loading ? (
          <p className="text-center py-8 text-sm text-slate-500">Đang tải danh sách phòng...</p>
        ) : rooms.length === 0 ? (
          <p className="text-center py-8 text-sm text-slate-500">
            Chưa có phòng trọ nào. Hãy bấm "Thêm phòng mới".
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-3 font-medium">Phòng</th>
                  <th className="py-3 px-3 font-medium">Khu vực</th>
                  <th className="py-3 px-3 font-medium">Giá thuê</th>
                  <th className="py-3 px-3 font-medium">Diện tích</th>
                  <th className="py-3 px-3 font-medium">Điện / Nước</th>
                  <th className="py-3 px-3 font-medium">Trạng thái</th>
                  <th className="py-3 px-3 font-medium text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/70">
                {rooms.map((room) => (
                  <tr key={room._id} className="hover:bg-slate-50 dark:hover:bg-slate-700/40">
                    <td className="py-3 px-3 font-bold">{room.roomNumber}</td>
                    <td className="py-3 px-3">{room.block}</td>
                    <td className="py-3 px-3 font-medium text-blue-600 dark:text-blue-400">
                      {Number(room.price).toLocaleString('vi-VN')} đ
                    </td>
                    <td className="py-3 px-3">{room.area} m²</td>
                    <td className="py-3 px-3 text-slate-500">
                      {room.currentElec} / {room.currentWater}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          STATUS_BADGES[room.status] || 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {room.status}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center justify-end gap-1.5">
                        {room.status === 'Đang thuê' && (
                          <button
                            onClick={() => setViewingTenantRoomId(room._id)}
                            title="Xem hồ sơ người đang thuê"
                            className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-300"
                          >
                            <UserCheck className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setEditingRoom(room);
                            setFormModalOpen(true);
                          }}
                          title="Chỉnh sửa phòng"
                          className="p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-300"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openDeleteRoomConfirm(room)}
                          title="Xóa phòng"
                          className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/30 dark:text-red-300"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Khu vực 2: Danh sách khách đặt lịch xem phòng */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
        <div className="flex items-center gap-2 mb-5">
          <CalendarClock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <h2 className="text-lg font-bold">Khách hẹn xem phòng ({inquiries.length})</h2>
        </div>

        {inquiries.length === 0 ? (
          <p className="text-center py-6 text-sm text-slate-500">Chưa có khách nào đặt lịch xem phòng.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-3 font-medium">Phòng quan tâm</th>
                  <th className="py-3 px-3 font-medium">Họ tên khách</th>
                  <th className="py-3 px-3 font-medium">Số điện thoại</th>
                  <th className="py-3 px-3 font-medium">Lời nhắn</th>
                  <th className="py-3 px-3 font-medium">Thời gian gửi</th>
                  <th className="py-3 px-3 font-medium text-right">Xóa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/70">
                {inquiries.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50 dark:hover:bg-slate-700/40">
                    <td className="py-3 px-3 font-semibold text-blue-600 dark:text-blue-400">
                      {item.room ? `${item.room.roomNumber} (${item.room.block})` : 'Phòng đã xóa'}
                    </td>
                    <td className="py-3 px-3 font-medium">{item.fullName}</td>
                    <td className="py-3 px-3">{item.phone}</td>
                    <td className="py-3 px-3 text-slate-600 dark:text-slate-300 max-w-xs truncate">
                      {item.message || '—'}
                    </td>
                    <td className="py-3 px-3 text-slate-500">
                      {new Date(item.createdAt).toLocaleString('vi-VN')}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={() => openDeleteInquiryConfirm(item)}
                        title="Xóa lịch hẹn"
                        className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/30 dark:text-red-300"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modals */}
      {formModalOpen && (
        <RoomFormModal
          room={editingRoom}
          onClose={() => setFormModalOpen(false)}
          onSaved={fetchAllData}
        />
      )}

      {viewingTenantRoomId && (
        <TenantProfileModal
          roomId={viewingTenantRoomId}
          onClose={() => setViewingTenantRoomId(null)}
        />
      )}

      <ConfirmModal
        isOpen={confirmState.isOpen}
        title={confirmState.title}
        message={confirmState.message}
        loading={confirmState.loading}
        onConfirm={handleConfirmDelete}
        onCancel={closeConfirmModal}
      />
    </div>
  );
};

export default RoomsManagePage;