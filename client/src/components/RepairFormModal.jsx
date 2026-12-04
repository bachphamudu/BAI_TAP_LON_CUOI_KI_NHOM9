import { useState, useRef } from 'react';
import axiosClient from '../api/axiosClient';
import AlertMessage from './AlertMessage';

const RepairFormModal = ({ isOpen, onClose, onCreated }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!title.trim() || !description.trim()) {
      setError('Vui lòng nhập tiêu đề và mô tả chi tiết sự cố');
      return;
    }

    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      if (file) {
        formData.append('image', file);
      }

      const res = await axiosClient.post('/repairs', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      onCreated(res.data.data);
      setTitle('');
      setDescription('');
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Lỗi gửi yêu cầu sửa chữa');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-slate-800 rounded-xl max-w-md w-full p-6">
        <h3 className="text-lg font-bold mb-4">Gửi yêu cầu sửa chữa</h3>
        <AlertMessage type="error" message={error} />
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label htmlFor="repairTitle" className="block text-sm font-medium mb-1">Tiêu đề sự cố *</label>
            <input
              id="repairTitle"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border dark:bg-slate-700 dark:border-slate-600"
              placeholder="VD: Hỏng bóng đèn nhà tắm"
            />
          </div>
          <div>
            <label htmlFor="repairDesc" className="block text-sm font-medium mb-1">Mô tả chi tiết *</label>
            <textarea
              id="repairDesc"
              rows="3"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border dark:bg-slate-700 dark:border-slate-600"
              placeholder="Mô tả tình trạng hư hỏng..."
            />
          </div>
          <div>
            <label htmlFor="repairImage" className="block text-sm font-medium mb-1">Ảnh minh họa (tùy chọn)</label>
            <input
              ref={fileInputRef}
              id="repairImage"
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files[0])}
              className="w-full text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border text-sm">
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium disabled:opacity-50"
            >
              {submitting ? 'Đang gửi...' : 'Gửi yêu cầu'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RepairFormModal;