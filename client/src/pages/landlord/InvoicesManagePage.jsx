import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchInvoices, payInvoice } from '../../store/invoiceSlice';
import InvoiceDetailModal from '../../components/InvoiceDetailModal';

const InvoicesManagePage = () => {
  const dispatch = useDispatch();
  const { items, loading, error } = useSelector((state) => state.invoices);

  const [statusFilter, setStatusFilter] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [payError, setPayError] = useState('');

  useEffect(() => {
    dispatch(fetchInvoices(statusFilter ? { status: statusFilter } : {}));
  }, [dispatch, statusFilter]);

  const handlePay = async (id) => {
    setPayError('');
    const result = await dispatch(payInvoice(id));
    if (payInvoice.rejected.match(result)) {
      setPayError(result.payload);
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold">Quản Lý Hóa Đơn</h1>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-1.5 rounded-lg border text-sm"
        >
          <option value="">Tất cả</option>
          <option value="Chưa thu">Chưa thu</option>
          <option value="Đã thu">Đã thu</option>
        </select>
      </div>

      {(error || payError) && (
        <div className="mb-4 p-3 rounded-lg bg-rose-50 text-rose-700 text-sm">
          {payError || error}
        </div>
      )}

      {loading ? (
        <p>Đang tải...</p>
      ) : items.length === 0 ? (
        <p className="text-slate-500">Chưa có hóa đơn nào.</p>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="p-3">Tháng</th>
                <th className="p-3">Phòng</th>
                <th className="p-3">Người thuê</th>
                <th className="p-3 text-right">Tổng tiền</th>
                <th className="p-3">Trạng thái</th>
                <th className="p-3">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {items.map((inv) => (
                <tr key={inv._id}>
                  <td className="p-3">{inv.month}</td>
                  <td className="p-3 font-bold">{inv.room?.roomNumber}</td>
                  <td className="p-3">{inv.tenant?.fullName}</td>
                  <td className="p-3 text-right">
                    {Number(inv.totalAmount).toLocaleString('vi-VN')} đ
                  </td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        inv.status === 'Đã thu'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {inv.status}
                    </span>
                  </td>
                  <td className="p-3 flex gap-2">
                    <button
                      onClick={() => setSelectedInvoice(inv)}
                      className="px-3 py-1 rounded border text-xs"
                    >
                      Chi tiết
                    </button>
                    {inv.status === 'Chưa thu' && (
                      <button
                        onClick={() => handlePay(inv._id)}
                        className="px-3 py-1 rounded bg-blue-600 text-white text-xs"
                      >
                        Xác nhận thu
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <InvoiceDetailModal invoice={selectedInvoice} onClose={() => setSelectedInvoice(null)} />
    </div>
  );
};

export default InvoicesManagePage;