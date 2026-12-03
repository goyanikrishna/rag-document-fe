import { apiClient } from '@/lib/api-client';
import { IDocumentItem, IPaginatedResponse } from '@/types/api.types';
import { DocumentFilterInput } from '../schemas/document.schema';

function normalizeDocument(doc: any): IDocumentItem {
  if (!doc) return doc;
  return {
    ...doc,
    file_size: doc.file_size ?? doc.size ?? 0,
  };
}

export const documentApi = {
  getDocuments: async (
    params?: DocumentFilterInput,
  ): Promise<IPaginatedResponse<IDocumentItem>> => {
    const res = await apiClient.get('/documents', { params });
    const payload = res.data;

    // Format 1: { success, data: { documents: [...], pagination: { ... } } }
    if (payload?.data?.documents && Array.isArray(payload.data.documents)) {
      const rawDocs = payload.data.documents;
      const pagination = payload.data.pagination || {};
      const docs = rawDocs.map(normalizeDocument);
      return {
        data: docs,
        total: pagination.total ?? docs.length,
        page: pagination.page ?? params?.page ?? 1,
        limit: pagination.limit ?? params?.limit ?? 8,
        total_pages:
          pagination.total_pages ??
          Math.ceil(
            (pagination.total ?? docs.length) / (pagination.limit ?? 8),
          ),
      };
    }

    // Format 2: { success, data: [...] }
    if (payload?.data && Array.isArray(payload.data)) {
      const docs = payload.data.map(normalizeDocument);
      return {
        data: docs,
        total: payload.total ?? docs.length,
        page: payload.page ?? params?.page ?? 1,
        limit: payload.limit ?? params?.limit ?? 8,
        total_pages:
          payload.total_pages ??
          Math.ceil((payload.total ?? docs.length) / (params?.limit ?? 8)),
      };
    }

    // Format 3: [...] (raw array)
    if (Array.isArray(payload)) {
      const docs = payload.map(normalizeDocument);
      return {
        data: docs,
        total: docs.length,
        page: 1,
        limit: 8,
        total_pages: 1,
      };
    }

    // Fallback if data is already in PaginatedResponse format
    if (payload?.data) {
      return {
        ...payload,
        data: Array.isArray(payload.data)
          ? payload.data.map(normalizeDocument)
          : [],
      };
    }

    return {
      data: [],
      total: 0,
      page: 1,
      limit: 8,
      total_pages: 1,
    };
  },

  getDocumentById: async (id: string): Promise<IDocumentItem> => {
    const res = await apiClient.get(`/documents/${id}`);
    const rawDoc = res.data?.data || res.data;
    return normalizeDocument(rawDoc);
  },

  getDocumentFile: async (id: string): Promise<Blob> => {
    const res = await apiClient.get(`/documents/${id}/file`, {
      responseType: 'blob',
    });
    return res.data;
  },

  getDocumentContent: async (id: string): Promise<string> => {
    const res = await apiClient.get(`/documents/${id}/content`);
    return res.data?.data?.text ?? '';
  },

  uploadDocument: async (
    file: File,
  ): Promise<IDocumentItem & { message?: string }> => {
    const formData = new FormData();
    formData.append('file', file);

    const res = await apiClient.post('/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    const rawDoc = res.data?.data || res.data;
    const doc = normalizeDocument(rawDoc) as IDocumentItem & {
      message?: string;
    };
    if (res.data?.message) {
      doc.message = res.data.message;
    }
    return doc;
  },

  deleteDocument: async (
    id: string,
  ): Promise<{ success: boolean; message?: string }> => {
    const res = await apiClient.delete(`/documents/${id}`);
    return {
      success: res.data?.success ?? true,
      message: res.data?.message,
    };
  },
};
