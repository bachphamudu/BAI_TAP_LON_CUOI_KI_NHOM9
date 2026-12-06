import { useEffect, useRef, useState } from 'react';
import { Pencil, X, Save, Mail, Phone, IdCard, CalendarDays, UserRound, CheckCircle2 } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { useAuth } from '../../context/AuthContext';

const CCCD_REGEX = /^\d{12}$/;
const EDITABLE_FIELDS = ['cccd', 'dob', 'avatar'];
const EMPTY_FLAGS = { cccd: false, dob: false, avatar: false };
const EMPTY_DRAFT = { cccd: '', dob: '', avatar: '' };

const todayStr = () => new Date().toISOString().slice(0, 10);
const formatDate = (value) =>
  new Date(value).toLocaleDateString('vi-VN', { timeZone: 'UTC' });

// Cắt ảnh vuông ở giữa và thu nhỏ còn 256x256 để lưu gọn trong database
const resizeImage = (file, size = 256) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không đọc được file ảnh'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('File được chọn không phải ảnh hợp lệ'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        canvas.getContext('2d').drawImage(img, sx, sy, side, side, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

// Một dòng thông tin. Chỉ hiện nút bút khi trường còn thiếu (canEdit)
const InfoRow = ({ icon: Icon, label, canEdit, editing, onToggle, children }) => (
  <div className="flex items-center gap-4 py-4 border-b last:border-b-0 border-slate-100 dark:border-slate-700">
    <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300">
      <Icon className="w-5 h-5" />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
      <div className="mt-0.5 font-medium text-slate-800 dark:text-slate-100 break-words">
        {children}
      </div>
    </div>
    {canEdit && (
      <button
        type="button"
        onClick={onToggle}
        aria-label={editing ? `Hủy chỉnh sửa ${label}` : `Chỉnh sửa ${label}`}
        title={editing ? 'Hủy' : 'Chỉnh sửa'}
        className={`p-2 rounded-lg transition ${
          editing
            ? 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700'
            : 'text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-700'
        }`}
      >
        {editing ? <X className="w-4 h-4" /> : <Pencil className="w-4 h-4" />}
      </button>
    )}
  </div>
);

const NotUpdated = () => <span className="italic font-normal text-slate-400">Chưa cập nhật</span>;

const inputClass =
  'w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500';

const ProfilePage = () => {
  const { user, updateUserLocal } = useAuth();
  const fileInputRef = useRef(null);

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(EMPTY_FLAGS);
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Lấy hồ sơ mới nhất từ server
  useEffect(() => {
    axiosClient
      .get('/auth/me')
      .then((res) => setProfile(res.data.data))
      .catch(() => {
        setProfile(user); // Lỗi mạng: dùng tạm thông tin đã lưu lúc đăng nhập
        setError('Không tải được hồ sơ mới nhất từ máy chủ');
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading || !profile) {
    return <p className="p-6 text-center text-slate-500">Đang tải thông tin...</p>;
  }

  // Trường nào còn thiếu thì mới được chỉnh sửa
  const missing = {
    cccd: !profile.cccd,
    dob: !profile.dob,
    avatar: !profile.avatar
  };
  const anyMissing = EDITABLE_FIELDS.some((f) => missing[f]);
  const hasChanges = EDITABLE_FIELDS.some((f) => editing[f] && draft[f]);

  const clearMessages = () => {
    setError('');
    setSuccess('');
  };

  const toggleEdit = (field) => {
    clearMessages();
    setEditing((prev) => ({ ...prev, [field]: !prev[field] }));
    setDraft((prev) => ({ ...prev, [field]: '' })); // Hủy hoặc mở lại đều bắt đầu từ trống
  };

  const handleDraft = (field, value) => {
    clearMessages();
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  const handlePickAvatar = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // Cho phép chọn lại cùng một file
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Vui lòng chọn file ảnh (png, jpg, webp)');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Ảnh không được vượt quá 5MB');
      return;
    }

    try {
      handleDraft('avatar', await resizeImage(file));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSave = async () => {
    clearMessages();

    // Kiểm tra dữ liệu những trường đang chỉnh sửa
    const payload = {};
    if (editing.cccd) {
      const value = draft.cccd.trim();
      if (!CCCD_REGEX.test(value)) {
        setError('Số CCCD phải gồm đúng 12 chữ số');
        return;
      }
      payload.cccd = value;
    }
    if (editing.dob) {
      if (!draft.dob) {
        setError('Vui lòng chọn ngày sinh');
        return;
      }
      if (draft.dob > todayStr()) {
        setError('Ngày sinh không được ở tương lai');
        return;
      }
      payload.dob = draft.dob;
    }
    if (editing.avatar) {
      if (!draft.avatar) {
        setError('Vui lòng chọn ảnh đại diện');
        return;
      }
      payload.avatar = draft.avatar;
    }

    if (Object.keys(payload).length === 0) return;

    try {
      setSaving(true);
      const res = await axiosClient.put('/auth/profile', payload);
      const saved = res.data.data;

      setProfile(saved);
      updateUserLocal({ cccd: saved.cccd, dob: saved.dob, avatar: saved.avatar });
      setEditing(EMPTY_FLAGS);
      setDraft(EMPTY_DRAFT);
      setSuccess('Đã lưu thông tin cá nhân thành công!');
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể lưu thông tin, vui lòng thử lại');
    } finally {
      setSaving(false);
    }
  };

  const avatarSrc = editing.avatar && draft.avatar ? draft.avatar : profile.avatar;
  const initial = (profile.fullName || '?').trim().split(/\s+/).pop().charAt(0).toUpperCase();

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-5">
      <h1 className="text-2xl font-bold">Thông Tin Cá Nhân</h1>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 text-red-600 border border-red-200 text-sm">
          {error}
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-sm">
          <CheckCircle2 className="w-4 h-4" />
          {success}
        </div>
      )}

      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm p-6">
        {/* Ảnh đại diện */}
        <div className="flex items-center gap-5 pb-5 border-b border-slate-100 dark:border-slate-700">
          <div className="relative">
            {avatarSrc ? (
              <img
                src={avatarSrc}
                alt="Ảnh đại diện"
                className="w-24 h-24 rounded-full object-cover border-2 border-slate-200 dark:border-slate-600"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300 flex items-center justify-center text-3xl font-bold">
                {initial}
              </div>
            )}

            {missing.avatar && (
              <button
                type="button"
                onClick={() => toggleEdit('avatar')}
                aria-label={editing.avatar ? 'Hủy chỉnh sửa ảnh đại diện' : 'Chỉnh sửa ảnh đại diện'}
                title={editing.avatar ? 'Hủy' : 'Chỉnh sửa'}
                className="absolute -bottom-1 -right-1 p-1.5 rounded-full bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 shadow text-blue-600 hover:bg-blue-50"
              >
                {editing.avatar ? <X className="w-4 h-4" /> : <Pencil className="w-4 h-4" />}
              </button>
            )}
          </div>

          <div className="min-w-0">
            <h2 className="text-xl font-bold break-words">{profile.fullName}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Người thuê trọ</p>

            {editing.avatar && (
              <div className="mt-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handlePickAvatar}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-700"
                >
                  {draft.avatar ? 'Chọn ảnh khác' : 'Chọn ảnh từ máy'}
                </button>
              </div>
            )}
            {!profile.avatar && !editing.avatar && (
              <p className="mt-1 text-xs italic text-slate-400">Chưa có ảnh đại diện</p>
            )}
          </div>
        </div>

        {/* Thông tin tài khoản: luôn có sẵn từ lúc đăng ký nên không chỉnh sửa */}
        <InfoRow icon={UserRound} label="Họ và tên">
          {profile.fullName}
        </InfoRow>
        <InfoRow icon={Mail} label="Email (Gmail)">
          {profile.email}
        </InfoRow>
        <InfoRow icon={Phone} label="Số điện thoại">
          {profile.phone}
        </InfoRow>

        {/* Thông tin bổ sung: thiếu thì có nút bút để nhập */}
        <InfoRow
          icon={IdCard}
          label="Số CCCD"
          canEdit={missing.cccd}
          editing={editing.cccd}
          onToggle={() => toggleEdit('cccd')}
        >
          {editing.cccd ? (
            <input
              type="text"
              inputMode="numeric"
              maxLength={12}
              value={draft.cccd}
              onChange={(e) => handleDraft('cccd', e.target.value.replace(/\D/g, ''))}
              placeholder="Nhập đủ 12 chữ số"
              autoFocus
              className={inputClass}
            />
          ) : profile.cccd ? (
            profile.cccd
          ) : (
            <NotUpdated />
          )}
        </InfoRow>

        <InfoRow
          icon={CalendarDays}
          label="Ngày sinh"
          canEdit={missing.dob}
          editing={editing.dob}
          onToggle={() => toggleEdit('dob')}
        >
          {editing.dob ? (
            <input
              type="date"
              max={todayStr()}
              value={draft.dob}
              onChange={(e) => handleDraft('dob', e.target.value)}
              className={inputClass}
            />
          ) : profile.dob ? (
            formatDate(profile.dob)
          ) : (
            <NotUpdated />
          )}
        </InfoRow>

        {/* Nút lưu */}
        <div className="pt-5 flex items-center justify-between gap-3">
          {anyMissing ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Bấm vào biểu tượng bút để bổ sung các thông tin còn thiếu, sau đó bấm Lưu.
            </p>
          ) : (
            <p className="text-sm text-emerald-600">Thông tin cá nhân của bạn đã đầy đủ.</p>
          )}

          {anyMissing && (
            <button
              type="button"
              onClick={handleSave}
              disabled={!hasChanges || saving}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Đang lưu...' : 'Lưu thông tin'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;