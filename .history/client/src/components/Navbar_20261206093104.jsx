import { Link, useNavigate } from 'react-router-dom';
import { Home, Sun, Moon, LogOut, Bell, User, UserRound, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const Navbar = () => {
  const { user, logout, canViewNotices } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-40 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-bold text-xl">
          <Home className="w-6 h-6" />
          <span>TrọNhóm09</span>
        </Link>

        <div className="flex items-center gap-3 md:gap-5">
          <Link to="/" className="text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-blue-600">
            Tìm phòng
          </Link>

          {user && canViewNotices && (
            <Link
              to="/notifications"
              className="flex items-center gap-1 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-blue-600"
            >
              <Bell className="w-4 h-4" />
              <span className="hidden sm:inline">Thông báo</span>
            </Link>
          )}

          {user?.role === 'landlord' && (
            <Link
              to="/landlord/rooms"
              className="flex items-center gap-1 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Quản lý trọ</span>
            </Link>
          )}

          {user?.role === 'tenant' && (
            <Link
              to="/tenant"
              className="flex items-center gap-1 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline"
            >
              <User className="w-4 h-4" />
              <span>Phòng của tôi</span>
            </Link>
          )}

          {user?.role === 'tenant' && (
            <Link
              to="/tenant/profile"
              className="flex items-center gap-1 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-blue-600"
            >
              <UserRound className="w-4 h-4" />
              <span className="hidden md:inline">Thông tin cá nhân</span>
            </Link>
          )}

          <button
            onClick={toggleTheme}
            aria-label="Đổi giao diện"
            className="p-2 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>

          {user ? (
            <div className="flex items-center gap-3">
              <span className="hidden md:inline text-sm font-medium text-slate-600 dark:text-slate-300">
                Xin chào, <b>{user.fullName}</b>
              </span>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-sm font-medium"
              >
                <LogOut className="w-4 h-4" />
                <span>Thoát</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-3 py-1.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                Đăng nhập
              </Link>
              <Link
                to="/register"
                className="px-3 py-1.5 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700"
              >
                Đăng ký
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;