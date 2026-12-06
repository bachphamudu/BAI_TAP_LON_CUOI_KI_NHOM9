import { useState, useEffect, useMemo } from 'react';
import axiosClient from '../../api/axiosClient';
import StatCard from '../../components/StatCard';

const DashboardPage = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Định dạng tiền Việt Nam
  const formatMoney = (amount) => {
    return Number(amount || 0).toLocaleString('vi-VN') + ' đ';
  };

  // Định dạng tháng
  const formatMonth = (month) => {
    const [year, monthNumber] = month.split('-');
    return `Tháng ${monthNumber}/${year}`;
  };

  // Lấy dữ liệu Dashboard từ Backend
  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await axiosClient.get(
        '/invoices/dashboard-stats'
      );

      setDashboard(response.data.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Không thể tải dữ liệu Dashboard.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  // Lấy dữ liệu an toàn (dashboard có thể chưa tải xong)
  // LƯU Ý: các hook phải đặt TRƯỚC mọi lệnh return sớm bên dưới
  const roomStats = dashboard?.roomStats || {};
  const monthlyRevenue = dashboard?.monthlyRevenue || [];
  const unpaidInvoices = dashboard?.unpaidInvoices || [];

  // Ghi nhớ tổng doanh thu, chỉ tính lại khi monthlyRevenue thay đổi
  const totalRevenue = useMemo(() => {
    return monthlyRevenue.reduce(
      (total, item) => total + item.totalRevenue,
      0
    );
  }, [monthlyRevenue]);

  // Tính tổng số tiền chưa thanh toán
  const totalUnpaid = useMemo(() => {
    return unpaidInvoices.reduce(
      (total, invoice) => total + invoice.totalAmount,
      0
    );
  }, [unpaidInvoices]);

  if (loading) {
    return (
      <div className="p-6 text-center text-gray-600">
        Đang tải dữ liệu Dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="m-5 rounded-lg bg-red-100 p-4 text-red-700">
        {error}
        <button
          onClick={fetchDashboard}
          className="ml-3 font-semibold underline"
        >
          Thử lại
        </button>
      </div>
    );
  }

  if (!dashboard) return null;

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-5">

      {/* Tiêu đề */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Tổng quan quản lý nhà trọ
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Theo dõi tình hình phòng, doanh thu và công nợ
        </p>
      </div>

      {/* Các thẻ thống kê */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Tổng số phòng"
          value={roomStats.totalRooms}
          subtitle="Tổng số phòng hiện có"
          colorClass="text-blue-600"
        />

        <StatCard
          title="Phòng trống"
          value={roomStats.vacantRooms}
          subtitle="Sẵn sàng cho thuê"
          colorClass="text-green-600"
        />

        <StatCard
          title="Phòng đang thuê"
          value={roomStats.occupiedRooms}
          subtitle="Đang có người thuê"
          colorClass="text-orange-600"
        />

        <StatCard
          title="Tổng doanh thu"
          value={formatMoney(totalRevenue)}
          subtitle="Tổng doanh thu từ hóa đơn đã thu"
          colorClass="text-purple-600"
        />

      </div>

      {/* Thống kê phòng đang sửa */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-sm text-gray-500">
          Số phòng đang sửa chữa
        </p>

        <p className="mt-1 text-2xl font-bold text-red-600">
          {roomStats.repairingRooms}
        </p>
      </div>

      {/* Thống kê doanh thu theo tháng */}
      <div className="overflow-hidden rounded-xl bg-white shadow-sm">

        <h2 className="border-b p-5 text-lg font-bold text-gray-800">
          Thống kê doanh thu theo tháng
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">

            <thead className="bg-gray-100">
              <tr>
                <th className="p-4">Tháng</th>
                <th className="p-4">Số hóa đơn đã thu</th>
                <th className="p-4">Tổng doanh thu</th>
              </tr>
            </thead>

            <tbody>
              {monthlyRevenue.length === 0 ? (
                <tr>
                  <td colSpan="3" className="p-5 text-center text-gray-500">
                    Chưa có dữ liệu doanh thu.
                  </td>
                </tr>
              ) : (
                monthlyRevenue.map((item) => (
                  <tr key={item._id} className="border-t">
                    <td className="p-4 font-medium">
                      {formatMonth(item._id)}
                    </td>

                    <td className="p-4">
                      {item.invoiceCount}
                    </td>

                    <td className="p-4 font-semibold text-green-600">
                      {formatMoney(item.totalRevenue)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>

          </table>
        </div>
      </div>

      {/* Danh sách phòng chưa thanh toán */}
      <div className="overflow-hidden rounded-xl bg-white shadow-sm">

        <h2 className="border-b p-5 text-lg font-bold text-gray-800">
          Danh sách phòng chưa thanh toán
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">

            <thead className="bg-gray-100">
              <tr>
                <th className="p-4">Phòng</th>
                <th className="p-4">Khu nhà</th>
                <th className="p-4">Người thuê</th>
                <th className="p-4">Số điện thoại</th>
                <th className="p-4">Tháng</th>
                <th className="p-4">Số tiền nợ</th>
              </tr>
            </thead>

            <tbody>
              {unpaidInvoices.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-5 text-center text-gray-500">
                    Không có phòng đang nợ tiền.
                  </td>
                </tr>
              ) : (
                unpaidInvoices.map((invoice) => (
                  <tr key={invoice._id} className="border-t">
                    <td className="p-4 font-semibold">
                      {invoice.roomNumber}
                    </td>

                    <td className="p-4">
                      {invoice.block}
                    </td>

                    <td className="p-4">
                      {invoice.tenantName}
                    </td>

                    <td className="p-4">
                      {invoice.tenantPhone}
                    </td>

                    <td className="p-4">
                      {formatMonth(invoice.month)}
                    </td>

                    <td className="p-4 font-semibold text-red-600">
                      {formatMoney(invoice.totalAmount)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>

          </table>
        </div>
      </div>

      {/* Tổng tiền chưa thanh toán */}
      <div className="rounded-xl border border-red-200 bg-white p-5 shadow-sm">
        <p className="text-sm text-gray-500">
          Tổng tiền chưa thanh toán
        </p>

        <p className="mt-1 text-2xl font-bold text-red-600">
          {formatMoney(totalUnpaid)}
        </p>
      </div>

      {/* Nút làm mới dữ liệu */}
      <div className="text-right">
        <button
          onClick={fetchDashboard}
          className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
        >
          Làm mới dữ liệu
        </button>
      </div>

    </div>
  );
};

export default DashboardPage;