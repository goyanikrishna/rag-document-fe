import { showToast } from '@/lib/toast';

export function handleApiError(error: any, fallbackMessage?: string) {
  const backendMessage =
    error?.response?.data?.message ||
    error?.response?.data?.error?.message ||
    (typeof error?.response?.data?.error === 'string'
      ? error?.response?.data?.error
      : null) ||
    error?.message;

  const errorMessage =
    backendMessage || fallbackMessage || 'An unexpected error occurred';
  showToast.error(errorMessage);
}
