import * as yup from 'yup';

export const documentFilterSchema = yup.object({
  search: yup.string().trim().optional(),
  sort: yup
    .string()
    .oneOf(['uploaded_at', 'original_name', 'file_size', 'status'])
    .default('uploaded_at'),
  order: yup.string().oneOf(['asc', 'desc']).default('desc'),
  page: yup.number().min(1).default(1),
  limit: yup.number().min(1).max(100).default(8),
});

export type DocumentFilterInput = yup.InferType<typeof documentFilterSchema>;
