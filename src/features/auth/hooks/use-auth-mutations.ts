import { useMutation } from '@tanstack/react-query';
import { authApi } from '../services/auth.api';
import { useAuth } from '@/hooks/use-auth';
import { showToast } from '@/lib/toast';
import { handleApiError } from '@/lib/error-handler';
import { useRouter } from 'next/navigation';
import { LoginInput, RegisterInput } from '../schemas/auth.schema';

export function useLogin() {
  const { setAuth } = useAuth();
  const router = useRouter();

  return useMutation({
    mutationFn: (data: LoginInput) => authApi.login(data),
    onSuccess: (data) => {
      const token = data.token || data.tokens?.access_token || '';
      if (data.user && token) {
        setAuth(data.user, token);
        if (data.message) {
          showToast.success(data.message);
        }
        router.push('/documents');
      } else if (data.message) {
        showToast.error(data.message);
      }
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
}

export function useRegister() {
  const { setAuth } = useAuth();
  const router = useRouter();

  return useMutation({
    mutationFn: (data: RegisterInput) => authApi.register(data),
    onSuccess: (data) => {
      const token = data.token || data.tokens?.access_token || '';
      if (data.message) {
        showToast.success(data.message);
      }
      if (data.user && token) {
        setAuth(data.user, token);
        router.push('/documents');
      } else {
        router.push('/login');
      }
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
}
