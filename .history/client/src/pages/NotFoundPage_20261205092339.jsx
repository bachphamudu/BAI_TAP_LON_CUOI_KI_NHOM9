import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div className="py-16 text-center space-y-4">
      <h1 className="text-6xl font-extrabold text-blue-600 dark:text-blue-400">404</h1>
      <h2 className="text-xl font-bold">Không tìm thấy trang yêu cầu</h2>
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Đường dẫn bạn truy cập không tồn tại hoặc đã bị thay đổi.
      </p>
      <div className="pt-2">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
        >
          <Home className="w-4 h-4" />
          <span>Quay về trang chủ</span>
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;