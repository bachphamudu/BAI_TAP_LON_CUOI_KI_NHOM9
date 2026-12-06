import { useState, useEffect } from 'react';
import axiosClient from '../../api/axiosClient';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';

const RepairsManagePage = () => {
  const [repairs, setRepairs] = useState([]);
  const [loading, setLoading] = useState(true);

  const apiBase = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace('/api', '');

  useEffect(() => {
    axiosClient
      .get('/repairs')
      .then((res) => setRepairs(res.data.data))
      .catch((error) => console.error(error))
      .finally(() => setLoading(false));
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await axiosClient.patch(`/repairs/${id}/status`, { status: newStatus });
      setRepairs((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, status: res.data.data?.status || newStatus } : item
        )
      );
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Yêu Cầu Sửa Chữa Từ Người Thuê</h1>

      {repairs.length === 0 ? (
        <p className="text-slate-500">Chưa có yêu cầu sửa chữa nào.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {repairs.map((item) => (
            <div
              key={item._id}
              className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-slate-200 dark:border-slate-700"
            >
              <div className="flex justify-between items-start mb-2">
                <div>
                  <span className="text-xs font-bold text-blue-600">
                    Phòng {item.room?.roomNumber} • {item.tenant?.fullName}
                  </span>
                  <h3 className="font-bold text-base mt-0.5">{item.title}</h3>
                </div>
                <StatusBadge status={item.status} />
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300 mb-3">{item.description}</p>

              {item.imageUrl && (
                <img
                  src={item.imageUrl.startsWith('http') ? item.imageUrl : `${apiBase}${item.imageUrl}`}
                  alt={item.title}
                  className="w-full h-40 object-cover rounded-lg mb-3"
                />
              )}

              <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-700">
                <span className="text-xs text-slate-400">
                  {new Date(item.createdAt).toLocaleDateString('vi-VN')}
                </span>
                <select
                  value={item.status}
                  onChange={(e) => handleStatusChange(item._id, e.target.value)}
                  className="px-2.5 py-1 rounded border border-slate-200 text-xs dark:bg-slate-700 dark:border-slate-600"
                >
                  <option value="Mới">Mới</option>
                  <option value="Đang xử lý">Đang xử lý</option>
                  <option value="Xong">Xong</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RepairsManagePage;