import { useEffect, useState } from 'react';
import { Search, RotateCcw, Maximize2, Building2, CalendarPlus, ChevronLeft, ChevronRight } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import InquiryModal from '../components/InquiryModal';

const STATUS_BADGES = {
  'Trống': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  'Đang thuê': 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  'Đang sửa': 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300'
};

const HomePage = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRoom, setSelectedRoom] = useState(null);

  // Bộ lọc & phân trang
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRooms, setTotalRooms] = useState(0);

  const fetchRooms = async (targetPage = page) => {
    setLoading(true);
    try {
      const params = { page: targetPage, limit: 6 };
      if (search.trim()) params.search = search.trim();
      if (status) params.status = status;
      if (minPrice) params.minPrice = minPrice;
      if (maxPrice) params.maxPrice = maxPrice;

      const { data } = await axiosClient.get('/rooms', { params });
      setRooms(data.data || []);
      setPage(data.page || 1);
      setTotalPages(data.pages || 1);
      setTotalRooms(data.total || 0);
    } catch (error) {
      console.error('Lỗi tải danh sách phòng:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms(page);
  }, [page]);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchRooms(1);
  };

  const handleResetFilters = () => {
    setSearch('');
    setStatus('');
    setMinPrice('');
    setMaxPrice('');
    setPage(1);
    setTimeout(() => {
      axiosClient.get('/rooms', { params: { page: 1, limit: 6 } }).then(({ data }) => {
        setRooms(data.data || []);
        setTotalPages(data.pages || 1);
        setTotalRooms(data.total || 0);
      });
    }, 0);
  };

  return (
    <div className="space-y-6">
      {/* Banner giới thiệu */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 md:p-8 text-white shadow-sm">
        <h1 className="text-2xl md:text-3xl font-bold mb-2">Tìm kiếm phòng trọ phù hợp với bạn</h1>
        <p className="text-blue-100 text-sm md:text-base">
          Tra cứu nhanh phòng trống theo khu vực, mức giá và đặt lịch hẹn xem phòng trực tiếp với chủ trọ.
        </p>
      </div>

      {/* Thanh tìm kiếm & bộ lọc */}
      <form
        onSubmit={handleFilterSubmit}
        className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
      >
        <div className="relative lg:col-span-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Số phòng, dãy trọ..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="Trống">Phòng trống</option>
          <option value="Đang thuê">Đang thuê</option>
          <option value="Đang sửa">Đang sửa</option>
        </select>

        <input
          type="number"
          min="0"
          step="100000"
          placeholder="Giá từ (VNĐ)"
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <input
          type="number"
          min="0"
          step="100000"
          placeholder="Giá đến (VNĐ)"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 py-2 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
          >
            Lọc phòng
          </button>
          <button
            type="button"
            onClick={handleResetFilters}
            title="Đặt lại bộ lọc"
            className="p-2 rounded-lg border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </form>

      {/* Kết quả hiển thị */}
      <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-400">
        <span>
          Tìm thấy <b>{totalRooms}</b> phòng phù hợp
        </span>
        <span>
          Trang {page} / {totalPages}
        </span>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-500">Đang tải danh sách phòng...</div>
      ) : rooms.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-xl p-12 text-center border border-slate-200 dark:border-slate-700">
          <p className="text-slate-500">Không tìm thấy phòng trọ nào khớp với tiêu chí lọc.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {rooms.map((room) => {
            const isAvailable = room.status === 'Trống';
            return (
              <div
                key={room._id}
                className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-5 flex flex-col justify-between hover:shadow-md transition-shadow"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      <h2 className="text-lg font-bold text-slate-800 dark:text-white">
                        Phòng {room.roomNumber}
                      </h2>
                      <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                        <Building2 className="w-3.5 h-3.5" />
                        <span>{room.block}</span>
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        STATUS_BADGES[room.status] || 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {room.status}
                    </span>
                  </div>

                  <div className="text-xl font-bold text-blue-600 dark:text-blue-400 mb-3">
                    {Number(room.price).toLocaleString('vi-VN')}{' '}
                    <span className="text-xs font-normal text-slate-500">đ/tháng</span>
                  </div>

                  <div className="flex items-center gap-4 text-sm text-slate-600 dark:text-slate-300 mb-3">
                    <span className="flex items-center gap-1">
                      <Maximize2 className="w-4 h-4 text-slate-400" />
                      {room.area} m²
                    </span>
                  </div>

                  <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 mb-5">
                    {room.description || 'Phòng thoáng mát, sạch sẽ, an ninh đảm bảo 24/7.'}
                  </p>
                </div>

                <button
                  onClick={() => setSelectedRoom(room)}
                  disabled={!isAvailable}
                  className={`w-full py-2.5 px-4 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
                    isAvailable
                      ? 'bg-blue-600 hover:bg-blue-700 text-white'
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <CalendarPlus className="w-4 h-4" />
                  <span>{isAvailable ? 'Đặt lịch xem phòng' : 'Hiện không trống'}</span>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Điều hướng phân trang */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="p-2 rounded-lg border border-slate-300 dark:border-slate-600 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-700"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
            <button
              key={pageNum}
              onClick={() => setPage(pageNum)}
              className={`w-9 h-9 rounded-lg text-sm font-medium ${
                page === pageNum
                  ? 'bg-blue-600 text-white'
                  : 'border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              {pageNum}
            </button>
          ))}

          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="p-2 rounded-lg border border-slate-300 dark:border-slate-600 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-700"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Modal đặt lịch xem phòng */}
      {selectedRoom && (
        <InquiryModal room={selectedRoom} onClose={() => setSelectedRoom(null)} />
      )}
    </div>
  );
};

export default HomePage;