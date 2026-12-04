const money = (n) => `${Number(n).toLocaleString('vi-VN')} đ`;

const Row = ({ label, value, bold }) => (
  <div className={`flex justify-between py-1.5 text-sm ${bold ? 'font-bold' : ''}`}>
    <span className="text-slate-500">{label}</span>
    <span>{value}</span>
  </div>
);

const InvoiceDetailModal = ({ invoice, onClose }) => {
  if (!invoice) return null;

  const elecUsed = invoice.newElec - invoice.oldElec;
  const waterUsed = invoice.newWater - invoice.oldWater;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">
            Phiếu thu tháng {invoice.month} - Phòng {invoice.room?.roomNumber}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 text-xl">
            ×
          </button>
        </div>

        <Row label="Người thuê" value={invoice.tenant?.fullName || '---'} />
        <Row label="Tiền phòng" value={money(invoice.roomPrice)} />
        <Row
          label={`Điện (${invoice.oldElec} → ${invoice.newElec}: ${elecUsed} số)`}
          value={money(elecUsed * invoice.elecPrice)}
        />
        <Row
          label={`Nước (${invoice.oldWater} → ${invoice.newWater}: ${waterUsed} khối)`}
          value={money(waterUsed * invoice.waterPrice)}
        />
        <Row label="Phí dịch vụ" value={money(invoice.serviceFee)} />

        <div className="border-t mt-2 pt-2">
          <Row label="Tổng cộng" value={money(invoice.totalAmount)} bold />
          <Row label="Trạng thái" value={invoice.status} />
        </div>

        <button
          onClick={onClose}
          className="mt-4 w-full rounded-lg bg-slate-100 py-2 text-sm font-medium"
        >
          Đóng
        </button>
      </div>
    </div>
  );
};

export default InvoiceDetailModal;