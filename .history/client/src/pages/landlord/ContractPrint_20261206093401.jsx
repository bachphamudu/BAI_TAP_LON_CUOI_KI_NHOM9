import './ContractPrint.css';
import { useAuth } from '../../context/AuthContext';

// Địa chỉ nhà trọ (hệ thống chưa lưu địa chỉ chủ trọ trong tài khoản) - sửa tại đây khi cần
const LANDLORD_ADDRESS = '25 Nguyễn Trãi, Thanh Xuân, Hà Nội';

const ContractPrint = ({ contract, onClose }) => {
  // Hook phải gọi trước mọi lệnh return sớm
  const { user } = useAuth();

  if (!contract) return null;

  const { room, tenant } = contract;

  // Thông tin Bên A: tự động lấy từ tài khoản chủ trọ đang đăng nhập
  const landlord = {
    fullName: user?.fullName || 'Chưa cập nhật',
    phone: user?.phone || 'Chưa cập nhật',
    address: LANDLORD_ADDRESS
  };

  const formatMoney = (amount) => {
    return Number(amount || 0).toLocaleString('vi-VN') + ' VNĐ';
  };

  const formatDate = (date) => {
    if (!date) return 'Chưa cập nhật';

    return new Date(date).toLocaleDateString('vi-VN');
  };

  const contractCode = String(contract._id || '')
    .slice(-8)
    .toUpperCase();

  return (
    <div className="contract-print-wrapper">

      {/* Thanh công cụ */}
      <div className="no-print flex justify-center gap-3 p-4">
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
        >
          In hợp đồng / Lưu PDF
        </button>

        <button
          type="button"
          onClick={onClose}
          className="rounded-lg bg-gray-500 px-5 py-2 text-white hover:bg-gray-600"
        >
          Đóng
        </button>
      </div>

      {/* Nội dung hợp đồng */}
      <div className="contract-paper">

        {/* Quốc hiệu */}
        <div className="text-center">
          <h1 className="text-base font-bold uppercase">
            CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
          </h1>

          <p className="text-center font-bold">
            Độc lập - Tự do - Hạnh phúc
          </p>

          <div className="mx-auto my-3 w-32 border-t border-black" />

          <h2 className="mt-5 text-xl font-bold uppercase">
            HỢP ĐỒNG THUÊ PHÒNG TRỌ
          </h2>

          <p className="mt-2 text-center">
            Số hợp đồng: HD-{contractCode}
          </p>
        </div>

        <p className="mt-6">
          Hôm nay, ngày {formatDate(contract.createdAt)}, tại
          địa chỉ {landlord.address}, chúng tôi gồm có:
        </p>

        {/* Bên A */}
        <h3 className="mt-5 font-bold uppercase">
          BÊN A - BÊN CHO THUÊ
        </h3>

        <p>Họ và tên: {landlord.fullName}</p>
        <p>Số điện thoại: {landlord.phone}</p>
        <p>Địa chỉ: {landlord.address}</p>

        {/* Bên B */}
        <h3 className="mt-5 font-bold uppercase">
          BÊN B - BÊN THUÊ
        </h3>

        <p>Họ và tên: {tenant?.fullName || 'Chưa cập nhật'}</p>
        <p>Số điện thoại: {tenant?.phone || 'Chưa cập nhật'}</p>
        <p>Email: {tenant?.email || 'Chưa cập nhật'}</p>
        <p>CCCD/CMND: {tenant?.cccd || 'Chưa cập nhật'}</p>

        {/* Điều 1 */}
        <h3 className="mt-5 font-bold uppercase">
          ĐIỀU 1. THÔNG TIN PHÒNG THUÊ
        </h3>

        <p>Bên A đồng ý cho Bên B thuê phòng với thông tin:</p>
        <p>Mã phòng: {room?.roomNumber || 'Chưa cập nhật'}</p>
        <p>Dãy nhà: {room?.block || 'Chưa cập nhật'}</p>
        <p>Diện tích: {room?.area || 0} m²</p>
        <p>Mục đích sử dụng: Để ở.</p>
        <p>Ngày bắt đầu: {formatDate(contract.startDate)}</p>
        <p>Ngày kết thúc: {formatDate(contract.endDate)}</p>

        {/* Điều 2 */}
        <h3 className="mt-5 font-bold uppercase">
          ĐIỀU 2. GIÁ THUÊ VÀ CÁC KHOẢN CHI PHÍ
        </h3>

        <p>Tiền thuê phòng: {formatMoney(room?.price)}</p>
        <p>Tiền đặt cọc: {formatMoney(contract.deposit)}</p>
        <p>Giá điện: {formatMoney(room?.elecPrice)}/kWh</p>
        <p>Giá nước: {formatMoney(room?.waterPrice)}/m³</p>
        <p>Phí dịch vụ: {formatMoney(room?.serviceFee)}/tháng</p>

        {/* Điều 3 */}
        <h3 className="mt-5 font-bold uppercase">
          ĐIỀU 3. PHƯƠNG THỨC THANH TOÁN
        </h3>

        <p>
          Bên B có trách nhiệm thanh toán tiền thuê phòng và
          các khoản chi phí phát sinh theo kỳ thanh toán hàng tháng
          do hai bên thỏa thuận.
        </p>

        <p>
          Hình thức thanh toán có thể bằng tiền mặt hoặc chuyển
          khoản theo thông tin do Bên A cung cấp.
        </p>

        {/* Điều 4 */}
        <h3 className="mt-5 font-bold uppercase">
          ĐIỀU 4. QUYỀN VÀ NGHĨA VỤ CỦA BÊN A
        </h3>

        <p>- Bàn giao phòng đúng tình trạng đã thỏa thuận.</p>
        <p>
          - Đảm bảo quyền sử dụng phòng ổn định cho Bên B
          trong thời hạn thuê.
        </p>
        <p>- Thông báo rõ ràng các khoản chi phí thuê phòng.</p>
        <p>
          - Tiếp nhận và xử lý các yêu cầu sửa chữa thuộc
          trách nhiệm của mình.
        </p>

        {/* Điều 5 */}
        <h3 className="mt-5 font-bold uppercase">
          ĐIỀU 5. QUYỀN VÀ NGHĨA VỤ CỦA BÊN B
        </h3>

        <p>- Thanh toán đầy đủ tiền thuê và các khoản phí đúng hạn.</p>
        <p>- Giữ gìn tài sản, trang thiết bị và vệ sinh phòng thuê.</p>
        <p>
          - Tuân thủ quy định về an ninh, trật tự và phòng cháy chữa cháy.
        </p>
        <p>
          - Không tự ý sửa chữa phòng khi chưa có sự đồng ý của Bên A.
        </p>

        {/* Điều 6 */}
        <h3 className="mt-5 font-bold uppercase">
          ĐIỀU 6. CHẤM DỨT HỢP ĐỒNG
        </h3>

        <p>
          Hợp đồng chấm dứt khi hết thời hạn thuê, hai bên thống nhất
          chấm dứt trước thời hạn hoặc các trường hợp khác theo
          thỏa thuận và quy định pháp luật.
        </p>

        <p>
          Khi chấm dứt hợp đồng, hai bên tiến hành bàn giao phòng,
          đối chiếu công nợ và xử lý tiền đặt cọc theo thỏa thuận.
        </p>

        {/* Điều 7 */}
        <h3 className="mt-5 font-bold uppercase">
          ĐIỀU 7. CAM KẾT CHUNG
        </h3>

        <p>
          Hai bên cam kết cung cấp thông tin trung thực và thực hiện
          đúng các điều khoản trong hợp đồng. Mọi sửa đổi, bổ sung
          phải được hai bên thống nhất.
        </p>

        <p>
          Tranh chấp phát sinh được ưu tiên giải quyết thông qua
          thương lượng; nếu không đạt được thỏa thuận thì thực hiện
          theo quy định pháp luật.
        </p>

        <p className="mt-4">
          Hợp đồng được lập thành 02 bản có giá trị như nhau,
          mỗi bên giữ 01 bản.
        </p>

        <p className="mt-4 text-center italic">
          Hai bên đã đọc, hiểu rõ và đồng ý với nội dung hợp đồng.
        </p>

        {/* Chữ ký */}
        <div className="signature-section mt-12 grid grid-cols-2 gap-8 text-center">

          <div>
            <p className="font-bold uppercase">ĐẠI DIỆN BÊN A</p>
            <p className="text-sm italic">(Ký và ghi rõ họ tên)</p>

            <div className="h-24" />

            <p className="font-bold">{landlord.fullName}</p>
          </div>

          <div>
            <p className="font-bold uppercase">ĐẠI DIỆN BÊN B</p>
            <p className="text-sm italic">(Ký và ghi rõ họ tên)</p>

            <div className="h-24" />

            <p className="font-bold">
              {tenant?.fullName || 'Người thuê'}
            </p>
          </div>

        </div>

      </div>
    </div>
  );
};

export default ContractPrint;