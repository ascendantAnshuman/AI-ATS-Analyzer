import { useUI } from '../context/UIContext';

const styles = {
  success: 'border-emerald-400/40 bg-emerald-500/15',
  error: 'border-rose-400/40 bg-rose-500/15',
  info: 'border-cyan-400/40 bg-cyan-500/15'
};

const ToastContainer = () => {
  const { toasts } = useUI();

  return (
    <div className="fixed right-4 top-4 z-50 space-y-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`glass fade-in rounded-xl border px-4 py-3 text-sm ${styles[toast.type] || styles.info}`}
        >
          {toast.message}
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;
