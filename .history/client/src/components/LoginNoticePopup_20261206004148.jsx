import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, X } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';

// Số thông báo mới nhất hiển thị trong pop-up
const MAX_SHOWN = 5;

const typeStyle = {
  'Cắt điện/nước': 'bg-amber-100 text-amber-700',
  'Nội quy': 'bg-blue-100 text-blue-700',
  'Nhắc đóng tiền': 'bg-rose-100 text-rose-700',
  'Khác': 'bg-slate-100 text-slate-700'
};

// Pop-up thông báo hiện ngay sau khi người dùng đăng nhập / đăng ký.
// Cờ 'showLoginNotices' được AuthContext bật khi login thành công,
// và bị xóa ngay khi đọc -> tải lại trang (F5) sẽ không hiện lại.
const LoginNoticePopup = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [notices, setNotices] = useState([]);
  const [total, setTotal] = useState(0);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!user) {
      setIsOpen(false);
      return;
    }

    if (sessionStorage.getItem('showLoginNotices') !== '1') return;
    sessionStorage.removeItem('showLoginNotices');

    axiosClient
      .get('/notifications')
      .then((res) => {
        const list = res.data.data || [];
        if (list.length > 0) {
          setNotices(list.slice(0, MAX_SHOWN));
          setTotal(list.length);
          setIsOpen(true);
        }
      })
      .catch(() => {
        // Lỗi tải thông báo không được làm phiền người dùng lúc đăng nhập
      });
  }, [user]);

  if (!isOpen) return null;

  const handleViewAll = () => {
    setIsOpen(false);
    navigate('/notifications');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[1px] p-4">
      <div className="w-full max-w-lg max-h-[85vh] flex flex-col bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2.5 text-blue-600 dark:text-blue-400 font-bold">
            <div className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-900/30">
              <Bell className="w-5 h-5" />
            </div>
            <span>Thông báo từ chủ trọ</span>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Đóng"
            className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <ul className="flex-1 overflow-y-auto p-4 space-y-3">
          {notices.map((n) => (
            <li
              key={n._id}
              className="p-3 rounded-xl border border-slate-200 dark:border-slate-700"
            >
              <span
                className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                  typeStyle[n.type] || typeStyle['Khác']
                }`}
              >
                {n.type}
              </span>
              <h3 className="mt-2 font-semibold text-slate-800 dark:text-slate-100">
                {n.title}
              </h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 whitespace-pre-line">
                {n.content}
              </p>
              <p className="mt-2 text-xs text-slate-400">
                {new Date(n.createdAt).toLocaleString('vi-VN')}
              </p>
            </li>
          ))}
        </ul>

        <div className="flex items-center justify-between gap-2.5 px-6 py-4 border-t border-slate-200 dark:border-slate-700">
          <span className="text-xs text-slate-500">
            {total > MAX_SHOWN
              ? `Hiển thị ${MAX_SHOWN}/${total} thông báo mới nhất`
              : `${total} thông báo`}
          </span>
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={handleViewAll}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              Xem tất cả
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
            >
              Đã hiểu
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginNoticePopup;