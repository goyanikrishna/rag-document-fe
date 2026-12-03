import * as yup from 'yup';

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).{8,128}$/;
const PASSWORD_MSG =
  'Password must be 8–128 characters and include uppercase, lowercase, number, and special character.';

const emailField = yup
  .string()
  .trim()
  .lowercase()
  .required('Email is required')
  .max(254, 'Email must be at most 254 characters')
  .matches(EMAIL_REGEX, {
    message: 'Please provide a valid email address.',
    excludeEmptyString: true,
  });

export const registerSchema = yup.object({
  name: yup
    .string()
    .trim()
    .required('Name is required')
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be at most 100 characters'),
  email: emailField,
  password: yup
    .string()
    .trim()
    .required('Password is required')
    .min(8, PASSWORD_MSG)
    .max(128, PASSWORD_MSG)
    .matches(PASSWORD_REGEX, {
      message: PASSWORD_MSG,
      excludeEmptyString: true,
    }),
});

export const loginSchema = yup.object({
  email: emailField,
  password: yup
    .string()
    .trim()
    .required('Password is required')
    .max(128, 'Password must be at most 128 characters'),
});

export type RegisterInput = yup.InferType<typeof registerSchema>;
export type LoginInput = yup.InferType<typeof loginSchema>;
