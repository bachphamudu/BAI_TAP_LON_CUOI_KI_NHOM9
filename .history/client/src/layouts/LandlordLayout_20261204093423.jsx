import { NavLink, Outlet } from 'react-router-dom';
import { BarChart3, DoorOpen, FileText, Zap, Receipt, Wrench, Bell } from 'lucide-react';
import Navbar from '../components/Navbar';

const menuItems = [
  { to: '/landlord/dashboard', label: 'Thống kê doanh thu', icon: BarChart3 },
  { to: '/landlord/rooms', label: 'Phòng & Khách hẹn', icon: DoorOpen },
  { to: '/landlord/contracts', label: 'Hợp đồng thuê', icon: FileText },
  { to: '/landlord/utilities', label: 'Chốt điện nước', icon: Zap },
  { to: '/landlord/invoices', label: 'Quản lý hóa đơn', icon: Receipt },
  { to: '/landlord/repairs', label: 'Yêu cầu sửa chữa', icon: Wrench },
  { to: '/notifications', label: 'Đăng thông báo', icon: Bell }
];

const LandlordLayout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100">
      <Navbar />
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 flex flex-col md:flex-row gap-6">
        <aside className="w-full md:w-64 shrink-0">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-3 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </aside>
        <main className="flex-1 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default LandlordLayout;