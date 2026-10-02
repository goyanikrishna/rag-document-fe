import toast from 'react-hot-toast';

export const showToast = {
  success: (message: string) => {
    toast.success(message, {
      style: {
        background: '#0f172a',
        color: '#f8fafc',
        border: '1px solid #1e293b',
      },
    });
  },
  error: (message: string) => {
    toast.error(message, {
      style: {
        background: '#0f172a',
        color: '#f8fafc',
        border: '1px solid #7f1d1d',
      },
    });
  },
  info: (message: string) => {
    toast(message, {
      icon: 'ℹ️',
      style: {
        background: '#0f172a',
        color: '#f8fafc',
        border: '1px solid #1e293b',
      },
    });
  },
  loading: (message: string) => {
    return toast.loading(message, {
      style: {
        background: '#0f172a',
        color: '#f8fafc',
        border: '1px solid #1e293b',
      },
    });
  },
  dismiss: (toastId?: string) => {
    toast.dismiss(toastId);
  },
};
