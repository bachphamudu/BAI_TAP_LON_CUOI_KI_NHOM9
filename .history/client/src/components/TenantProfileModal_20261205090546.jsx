import { useEffect, useState } from 'react';
import { X, UserCheck, Phone, Mail, CreditCard, Calendar } from 'lucide-react';
import axiosClient from '../api/axiosClient';

const TenantProfileModal = ({ roomId, onClose }) => {
  const [roomDetail, setRoomDetail] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!roomId) return;
    setLoading(true);
    axiosClient
      .get(`/rooms/${roomId}`)
      .then(({ data }) => setRoomDetail(data.data))
      .catch((err) => console.error('Lỗi tải hồ sơ người thuê:', err))
      .finally(() => setLoading(false));
  }, [roomId]);

  if (!roomId) return null;

  const tenant = roomDetail?.activeTenant;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-bold">
            <UserCheck className="w-5 h-5" />
            <span>Người thuê phòng {roomDetail?.roomNumber || ''}</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {loading ? (
            <p className="text-center py-6 text-sm text-slate-500">Đang tải hồ sơ người thuê...</p>
          ) : !tenant ? (
            <div className="text-center py-6 space-y-2">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Phòng này chưa có hợp đồng hiệu lực gắn với tài khoản người thuê nào.
              </p>
              <p className="text-xs text-slate-400">
                (Hồ sơ sẽ tự hiển thị sau khi tạo hợp đồng thuê cho phòng này)
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-slate-700">
                <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300 flex items-center justify-center font-bold text-lg">
                  {tenant.fullName?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold text-base">{tenant.fullName}</h3>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                    Đang thuê hợp lệ
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 text-sm">
                <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
                  <Phone className="w-4 h-4 text-slate-400" />
                  <span>SĐT: <b>{tenant.phone}</b></span>
                </div>
                <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
                  <Mail className="w-4 h-4 text-slate-400" />
                  <span>Gmail: <b>{tenant.email}</b></span>
                </div>
                <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
                  <CreditCard className="w-4 h-4 text-slate-400" />
                  <span>CCCD: <b>{tenant.cccd || 'Chưa cập nhật'}</b></span>
                </div>
                <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <span>
                    Ngày sinh:{' '}
                    <b>{tenant.dob ? new Date(tenant.dob).toLocaleDateString('vi-VN') : 'Chưa cập nhật'}</b>
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="mt-6 flex justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-700 text-sm font-medium hover:bg-slate-200 dark:hover:bg-slate-600"
            >
              Đóng
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TenantProfileModal;