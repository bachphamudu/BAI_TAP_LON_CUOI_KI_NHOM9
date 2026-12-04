import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import StatusBadge from '../../components/StatusBadge';
import InvoiceDetailModal from '../../components/InvoiceDetailModal';
import RepairFormModal from '../../components/RepairFormModal';
import LoadingSpinner from '../../components/LoadingSpinner';

const TenantPortalPage = () => {
  const [contracts, setContracts] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [repairs, setRepairs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [isRepairOpen, setIsRepairOpen] = useState(false);

  useEffect(() => {
    const fetchTenantData = async () => {
      try {
        const [cRes, iRes, rRes] = await Promise.all([
          axiosClient.get('/contracts'),
          axiosClient.get('/invoices'),
          axiosClient.get('/repairs')
        ]);
        setContracts(cRes.data.data);
        setInvoices(iRes.data.data);
        setRepairs(rRes.data.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchTenantData();
  }, []);

  const handleViewInvoiceDetail = async (id) => {
    try {
      const res = await axiosClient.get(`/invoices/${id}`);
      setSelectedInvoice(res.data.data);
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) return <LoadingSpinner />;

  const activeContract = contracts.find((c) => c.status === 'Hiệu lực');

  return (
    <div className="space-y-8">
      <section className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm">
        <h1 className="text-2xl font-bold mb-4">Thông Tin Phòng & Hợp Đồng Của Tôi</h1>
        {!activeContract ? (
          <p className="text-slate-500">Bạn hiện chưa có hợp đồng thuê phòng nào đang hiệu lực.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-700/50">
              <span className="text-slate-500 block">Phòng đang ở</span>
              <span className="text-lg font-bold text-blue-600">
                {activeContract.room?.roomNumber} ({activeContract.room?.block})
              </span>
            </div>
            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-700/50">
              <span className="text-slate-500 block">Giá thuê hàng tháng</span>
              <span className="text-lg font-bold">
                {activeContract.room?.price.toLocaleString('vi-VN')} đ
              </span>
            </div>
            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-700/50">
              <span className="text-slate-500 block">Tiền đặt cọc</span>
              <span className="text-lg font-bold">{activeContract.deposit.toLocaleString('vi-VN')} đ</span>
            </div>
            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-700/50">
              <span className="text-slate-500 block">Thời hạn hợp đồng</span>
              <span className="font-semibold">
                {new Date(activeContract.startDate).toLocaleDateString('vi-VN')} -{' '}
                {new Date(activeContract.endDate).toLocaleDateString('vi-VN')}
              </span>
            </div>
          </div>
        )}
      </section>

      <section className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm">
        <h2 className="text-xl font-bold mb-4">Hóa Đơn Tiền Trọ Hàng Tháng</h2>
        {invoices.length === 0 ? (
          <p className="text-sm text-slate-500">Chưa có hóa đơn nào.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="border-b dark:border-slate-700 text-slate-500">
                <tr>
                  <th className="py-2">Tháng</th>
                  <th className="py-2">Điện tiêu thụ</th>
                  <th className="py-2">Nước tiêu thụ</th>
                  <th className="py-2">Tổng tiền</th>
                  <th className="py-2">Trạng thái</th>
                  <th className="py-2 text-right">Chi tiết</th>
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-slate-700">
                {invoices.map((inv) => (
                  <tr key={inv._id}>
                    <td className="py-3 font-semibold">{inv.month}</td>
                    <td className="py-3">{inv.newElec - inv.oldElec} kWh</td>
                    <td className="py-3">{inv.newWater - inv.oldWater} m³</td>
                    <td className="py-3 font-bold text-blue-600">{inv.totalAmount.toLocaleString('vi-VN')} đ</td>
                    <td className="py-3">
                      <StatusBadge status={inv.status} />
                    </td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => handleViewInvoiceDetail(inv._id)}
                        className="px-3 py-1 rounded bg-slate-100 dark:bg-slate-700 text-xs font-medium"
                      >
                        Xem phiếu
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Yêu Cầu Sửa Chữa Của Tôi</h2>
          <button
            onClick={() => setIsRepairOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" /> Báo hỏng thiết bị
          </button>
        </div>

        {repairs.length === 0 ? (
          <p className="text-sm text-slate-500">Bạn chưa gửi yêu cầu sửa chữa nào.</p>
        ) : (
          <div className="space-y-3">
            {repairs.map((rep) => (
              <div key={rep._id} className="p-4 rounded-lg border dark:border-slate-700 flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-sm">{rep.title}</h3>
                  <p className="text-xs text-slate-500 mt-1">{rep.description}</p>
                </div>
                <StatusBadge status={rep.status} />
              </div>
            ))}
          </div>
        )}
      </section>

      <InvoiceDetailModal invoice={selectedInvoice} onClose={() => setSelectedInvoice(null)} />
      <RepairFormModal
        isOpen={isRepairOpen}
        onClose={() => setIsRepairOpen(false)}
        onCreated={(newRepair) => setRepairs([newRepair, ...repairs])}
      />
    </div>
  );
};

export default TenantPortalPage;