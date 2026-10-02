import * as yup from 'yup';

export const querySchema = yup.object({
  question: yup
    .string()
    .trim()
    .min(1, 'Question cannot be empty')
    .max(1000, 'Question is too long (max 1000 chars)')
    .required('Question is required'),
  document_id: yup.string().optional(),
  stream: yup.boolean().default(false),
});

export type QueryInput = yup.InferType<typeof querySchema>;
