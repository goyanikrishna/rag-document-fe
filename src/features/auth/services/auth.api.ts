import { apiClient } from '@/lib/api-client';
import { IAuthResponse, IUser } from '@/types/api.types';
import { LoginInput, RegisterInput } from '../schemas/auth.schema';

export const authApi = {
  login: async (
    data: LoginInput,
  ): Promise<IAuthResponse & { message?: string }> => {
    const res = await apiClient.post('/auth/login', data);
    const result = res.data?.data || res.data;
    if (res.data?.message) {
      result.message = res.data.message;
    }
    return result;
  },

  register: async (
    data: RegisterInput,
  ): Promise<IAuthResponse & { message?: string }> => {
    const res = await apiClient.post('/auth/register', data);
    const result = res.data?.data || res.data;
    if (res.data?.message) {
      result.message = res.data.message;
    }
    return result;
  },

  me: async (): Promise<IUser> => {
    const res = await apiClient.get('/auth/me');
    return res.data?.data?.user || res.data?.user || res.data;
  },
};
