const ALERT_STYLES = {
  error:
    'bg-rose-50 border-rose-200 text-rose-700 dark:bg-rose-900/30 dark:border-rose-800 dark:text-rose-300',
  success:
    'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-900/30 dark:border-emerald-800 dark:text-emerald-300',
  warning:
    'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-900/30 dark:border-amber-800 dark:text-amber-300',
  info:
    'bg-blue-50 border-blue-200 text-blue-700 dark:bg-blue-900/30 dark:border-blue-800 dark:text-blue-300',
};

const AlertMessage = ({ type = 'error', message, onClose, children }) => {
  const content = message || children;
  if (!content) return null;

  const style = ALERT_STYLES[type] || ALERT_STYLES.info;

  return (
    <div
      role="alert"
      className={`flex items-center justify-between gap-3 px-4 py-3 rounded-lg border text-sm ${style}`}
    >
      <span>{content}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="font-semibold opacity-70 hover:opacity-100"
          aria-label="Đóng thông báo"
        >
          ×
        </button>
      )}
    </div>
  );
};

export default AlertMessage;