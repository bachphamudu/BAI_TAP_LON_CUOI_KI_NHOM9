import { useState } from 'react';
import { X, CalendarCheck, CheckCircle2 } from 'lucide-react';
import axiosClient from '../api/axiosClient';

const PHONE_REGEX = /^0\d{9}$/;

const InquiryModal = ({ room, onClose }) => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!room) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim()) {
      return setError('Vui lòng nhập họ và tên của bạn');
    }
    if (!PHONE_REGEX.test(phone.trim())) {
      return setError('Số điện thoại phải gồm đúng 10 chữ số và bắt đầu bằng số 0');
    }

    setLoading(true);
    try {
      await axiosClient.post(`/rooms/${room._id}/inquire`, {
        fullName: fullName.trim(),
        phone: phone.trim(),
        message: message.trim()
      });
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Gửi yêu cầu đặt lịch thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-bold">
            <CalendarCheck className="w-5 h-5" />
            <span>Đặt lịch xem phòng {room.roomNumber}</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {success ? (
            <div className="text-center py-6 space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
              <h3 className="text-lg font-bold">Gửi lịch hẹn thành công!</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Chủ trọ đã nhận được thông tin cho phòng <b>{room.roomNumber}</b> ({room.block}) và sẽ liên hệ qua số <b>{phone}</b> sớm nhất.
              </p>
              <button
                onClick={onClose}
                className="mt-4 px-5 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
              >
                Đóng cửa sổ
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-700/50 text-sm flex justify-between">
                <span>
                  Khu vực: <b>{room.block}</b> ({room.area} m²)
                </span>
                <span className="font-bold text-blue-600 dark:text-blue-400">
                  {Number(room.price).toLocaleString('vi-VN')} đ/tháng
                </span>
              </div>

              {error && (
                <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm border border-red-200">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium mb-1">Họ và tên *</label>
                <input
                  type="text"
                  required
                  placeholder="Nhập họ tên của bạn"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Số điện thoại liên hệ (10 số) *</label>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  placeholder="0912345678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Lời nhắn / Thời gian muốn xem</label>
                <textarea
                  rows={3}
                  placeholder="Ví dụ: Mình muốn qua xem phòng vào 17h chiều nay..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                  {loading ? 'Đang gửi...' : 'Xác nhận đặt lịch'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default InquiryModal;