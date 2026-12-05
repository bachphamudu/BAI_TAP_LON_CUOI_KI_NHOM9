import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosClient from '../../api/axiosClient';

const UtilitiesBulkPage = () => {
  const [rooms, setRooms] = useState([]);
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7)); 
  const [readings, setReadings] = useState({});   
  const [rowErrors, setRowErrors] = useState({}); 
  const [globalError, setGlobalError] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();


  useEffect(() => {
    axiosClient
      .get('/rooms', { params: { status: 'Đang thuê', limit: 100 } })
      .then((res) => {
        const rented = res.data.data;
        setRooms(rented);
        const init = {};
        rented.forEach((r) => {
          init[r._id] = { newElec: r.currentElec, newWater: r.currentWater };
        });
        setReadings(init);
      })
      .catch(() => setGlobalError('Lỗi tải danh sách phòng đang thuê'))
      .finally(() => setLoading(false));
  }, []);

  
  const checkValue = (value, oldVal) => {
    if (value === '' || value === null || value === undefined) return 'Vui lòng nhập chỉ số';
    if (Number(value) < oldVal) return `Số mới phải >= ${oldVal}`;
    return '';
  };

  
  const handleInputChange = (room, field, value) => {
    const oldVal = field === 'newElec' ? room.currentElec : room.currentWater;

    setReadings((prev) => ({
      ...prev,
      [room._id]: { ...prev[room._id], [field]: value }
    }));

    setRowErrors((prev) => {
      const err = { ...(prev[room._id] || {}) };
      delete err.server; 
      const msg = checkValue(value, oldVal);
      if (msg) err[field] = msg;
      else delete err[field];
      return { ...prev, [room._id]: err };
    });
  };

  const showServerErrors = (list) => {
    const mapped = {};
    list.forEach((item) => {
      mapped[item.roomId] = { server: item.message };
    });
    setRowErrors(mapped);
  };

  const handleSubmitAll = async (e) => {
    e.preventDefault();
    setGlobalError('');

    
    const newErrors = {};
    rooms.forEach((room) => {
      const r = readings[room._id] || {};
      const err = {};
      const elecMsg = checkValue(r.newElec, room.currentElec);
      const waterMsg = checkValue(r.newWater, room.currentWater);
      if (elecMsg) err.newElec = elecMsg;
      if (waterMsg) err.newWater = waterMsg;
      if (Object.keys(err).length > 0) newErrors[room._id] = err;
    });

    setRowErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      setGlobalError('Vui lòng sửa các dòng báo đỏ trước khi xuất hóa đơn.');
      return;
    }

    try {
      setSubmitting(true);
      const payload = rooms.map((r) => ({
        roomId: r._id,
        newElec: Number(readings[r._id].newElec),
        newWater: Number(readings[r._id].newWater)
      }));

      const res = await axiosClient.post('/invoices/bulk', { month, readings: payload });

      
      const rejected = res.data.errors || [];
      if (rejected.length > 0) {
        showServerErrors(rejected);
        setGlobalError(`Đã xuất ${res.data.data.length} hóa đơn, ${rejected.length} phòng bị từ chối.`);
        return;
      }

      navigate('/landlord/invoices');
    } catch (err) {
      const serverErrors = err.response?.data?.errors;
      if (Array.isArray(serverErrors)) showServerErrors(serverErrors);
      setGlobalError(err.response?.data?.message || 'Lỗi xuất hóa đơn hàng loạt');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p className="p-6">Đang tải...</p>;

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold">Chốt Chỉ Số Điện Nước và Xuất Hóa Đơn</h1>
        <label className="flex items-center gap-2 text-sm">
          Kỳ hóa đơn:
          <input
            id="invoiceMonth"
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="px-3 py-1.5 rounded-lg border"
          />
        </label>
      </div>

      {globalError && (
        <div className="mb-4 p-3 rounded-lg bg-rose-50 text-rose-700 text-sm">{globalError}</div>
      )}

      {rooms.length === 0 ? (
        <p className="text-slate-500">Hiện không có phòng nào đang thuê để chốt số.</p>
      ) : (
        <form onSubmit={handleSubmitAll} className="bg-white rounded-xl shadow-sm overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="p-3">Phòng</th>
                <th className="p-3">Điện cũ</th>
                <th className="p-3">Điện mới</th>
                <th className="p-3">Nước cũ</th>
                <th className="p-3">Nước mới</th>
                <th className="p-3 text-right">Tạm tính (đ)</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rooms.map((room) => {
                const cur = readings[room._id] || {};
                const err = rowErrors[room._id] || {};
                const hasError = Object.keys(err).length > 0;

                const elecDiff = Math.max(0, Number(cur.newElec || 0) - room.currentElec);
                const waterDiff = Math.max(0, Number(cur.newWater || 0) - room.currentWater);
                const estTotal =
                  room.price + elecDiff * room.elecPrice + waterDiff * room.waterPrice + room.serviceFee;

                return (
                  <tr key={room._id} className={hasError ? 'bg-rose-50' : ''}>
                    <td className="p-3 font-bold">
                      {room.roomNumber}
                      {err.server && (
                        <span className="block text-xs text-rose-600 font-normal">{err.server}</span>
                      )}
                    </td>
                    <td className="p-3 text-slate-500">{room.currentElec}</td>
                    <td className="p-3">
                      <input
                        type="number"
                        value={cur.newElec ?? ''}
                        onChange={(e) => handleInputChange(room, 'newElec', e.target.value)}
                        className={`w-28 px-2.5 py-1.5 rounded border ${
                          err.newElec ? 'border-rose-500' : 'border-slate-300'
                        }`}
                      />
                      {err.newElec && (
                        <span className="block text-xs text-rose-600 mt-1">{err.newElec}</span>
                      )}
                    </td>
                    <td className="p-3 text-slate-500">{room.currentWater}</td>
                    <td className="p-3">
                      <input
                        type="number"
                        value={cur.newWater ?? ''}
                        onChange={(e) => handleInputChange(room, 'newWater', e.target.value)}
                        className={`w-28 px-2.5 py-1.5 rounded border ${
                          err.newWater ? 'border-rose-500' : 'border-slate-300'
                        }`}
                      />
                      {err.newWater && (
                        <span className="block text-xs text-rose-600 mt-1">{err.newWater}</span>
                      )}
                    </td>
                    <td className="p-3 text-right font-semibold text-blue-600">
                      {estTotal.toLocaleString('vi-VN')} đ
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="p-4 border-t flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium disabled:opacity-50"
            >
              {submitting ? 'Đang phát hành...' : 'Phát hành tất cả hóa đơn'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default UtilitiesBulkPage;