import { apiClient } from '@/lib/api-client';
import { ApiRoutes } from '@/enums/routes.enum';
import { IUpdateWidgetSettingsPayload, IWidgetSettings } from '../types/widget.types';

export const widgetApi = {
  getSettings: async (): Promise<IWidgetSettings> => {
    const res = await apiClient.get(ApiRoutes.WIDGET_SETTINGS);
    return res.data?.data || res.data;
  },

  updateSettings: async (payload: IUpdateWidgetSettingsPayload): Promise<IWidgetSettings> => {
    const res = await apiClient.patch(ApiRoutes.WIDGET_SETTINGS, payload);
    return res.data?.data || res.data;
  },

  rotateKey: async (): Promise<IWidgetSettings> => {
    const res = await apiClient.post(ApiRoutes.WIDGET_ROTATE_KEY);
    return res.data?.data || res.data;
  },
};
