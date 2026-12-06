import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import ConfirmModal from '../components/ConfirmModal';

const TYPES = ['Cắt điện/nước', 'Nội quy', 'Nhắc đóng tiền', 'Khác'];

const typeStyle = {
  'Cắt điện/nước': 'bg-amber-100 text-amber-700',
  'Nội quy': 'bg-blue-100 text-blue-700',
  'Nhắc đóng tiền': 'bg-rose-100 text-rose-700',
  'Khác': 'bg-slate-100 text-slate-700'
};

const NotificationsPage = () => {
  const { user } = useAuth();
  const isLandlord = user?.role === 'landlord';

  const [notifications, setNotifications] = useState([]);
  const [typeFilter, setTypeFilter] = useState('');
  const [form, setForm] = useState({ title: '', content: '', type: 'Khác' });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  // Pop-up xác nhận xóa: lưu thông báo đang chờ xóa (null = đóng pop-up)
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setLoading(true);
    axiosClient
      .get('/notifications', { params: typeFilter ? { type: typeFilter } : {} })
      .then((res) => setNotifications(res.data.data))
      .catch((err) => setError(err.response?.data?.message || 'Lỗi tải thông báo'))
      .finally(() => setLoading(false));
  }, [typeFilter, reload]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.title.trim() || !form.content.trim()) {
      setError('Vui lòng nhập tiêu đề và nội dung thông báo.');
      return;
    }

    try {
      setSubmitting(true);
      await axiosClient.post('/notifications', form);
      setForm({ title: '', content: '', type: 'Khác' });
      setReload((n) => n + 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Lỗi đăng thông báo');
    } finally {
      setSubmitting(false);
    }
  };

  // Bấm nút "Xóa" chỉ mở pop-up, chưa xóa ngay
  const handleDelete = (notification) => {
    setDeleteTarget(notification);
  };

  const closeDeleteModal = () => {
    if (deleting) return;
    setDeleteTarget(null);
  };

  // Bấm "Xóa" trong pop-up mới gọi API
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      setError('');
      await axiosClient.delete(`/notifications/${deleteTarget._id}`);
      setDeleteTarget(null);
      setReload((n) => n + 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Lỗi xóa thông báo');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold">Thông Báo</h1>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="px-3 py-1.5 rounded-lg border text-sm"
        >
          <option value="">Tất cả loại</option>
          {TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-rose-50 text-rose-700 text-sm">{error}</div>
      )}

      {isLandlord && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 bg-white rounded-xl shadow-sm space-y-3">
          <h2 className="font-semibold">Đăng thông báo mới</h2>
          <input
            type="text"
            value={form.title}
            onChange={(e) => handleChange('title', e.target.value)}
            placeholder="Tiêu đề"
            className="w-full px-3 py-2 rounded-lg border text-sm"
          />
          <textarea
            value={form.content}
            onChange={(e) => handleChange('content', e.target.value)}
            placeholder="Nội dung (lịch cắt điện/nước, nội quy, nhắc đóng tiền...)"
            rows={3}
            className="w-full px-3 py-2 rounded-lg border text-sm"
          />
          <div className="flex items-center justify-between">
            <select
              value={form.type}
              onChange={(e) => handleChange('type', e.target.value)}
              className="px-3 py-1.5 rounded-lg border text-sm"
            >
              {TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium disabled:opacity-50"
            >
              {submitting ? 'Đang đăng...' : 'Đăng thông báo'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p>Đang tải...</p>
      ) : notifications.length === 0 ? (
        <p className="text-slate-500">Chưa có thông báo nào.</p>
      ) : (
        <ul className="space-y-3">
          {notifications.map((n) => (
            <li key={n._id} className="p-4 bg-white rounded-xl shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      typeStyle[n.type] || typeStyle['Khác']
                    }`}
                  >
                    {n.type}
                  </span>
                  <h3 className="mt-2 font-semibold">{n.title}</h3>
                  <p className="mt-1 text-sm text-slate-600 whitespace-pre-line">{n.content}</p>
                  <p className="mt-2 text-xs text-slate-400">
                    {new Date(n.createdAt).toLocaleString('vi-VN')}
                  </p>
                </div>
                {isLandlord && (
                  <button
                    onClick={() => handleDelete(n)}
                    className="px-3 py-1 rounded border text-xs text-rose-600"
                  >
                    Xóa
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Xóa thông báo"
        message={`Bạn có chắc muốn xóa thông báo "${deleteTarget?.title || ''}"? Thao tác này không thể hoàn tác.`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={closeDeleteModal}
      />
    </div>
  );
};

export default NotificationsPage;