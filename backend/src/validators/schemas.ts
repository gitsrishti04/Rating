import { z } from 'zod';

// Password requirement: 8-16 characters, must include at least one uppercase letter and one special character
export const passwordSchema = z
  .string()
  .min(8, { message: 'Password must be between 8 and 16 characters' })
  .max(16, { message: 'Password must be between 8 and 16 characters' })
  .refine((val) => /[A-Z]/.test(val), {
    message: 'Password must include at least one uppercase letter',
  })
  .refine((val) => /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]/.test(val), {
    message: 'Password must include at least one special character',
  });

// Name requirement: Min 20 characters, Max 60 characters
export const nameSchema = z
  .string()
  .trim()
  .min(20, { message: 'Name must be between 20 and 60 characters' })
  .max(60, { message: 'Name must be between 20 and 60 characters' });

// Address requirement: Max 400 characters
export const addressSchema = z
  .string()
  .trim()
  .min(1, { message: 'Address is required' })
  .max(400, { message: 'Address cannot exceed 400 characters' });

// Email requirement: standard email validation
export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email({ message: 'Must be a valid email address' });

// Role enum
export const roleSchema = z.enum(['ADMIN', 'USER', 'STORE_OWNER']);

// Signup schema for Normal User
export const registerSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
  address: addressSchema,
});

// Login schema
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, { message: 'Password is required' }),
});

// Change Password schema
export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, { message: 'Current password is required' }),
  newPassword: passwordSchema,
});

// Admin Add User schema
export const adminAddUserSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
  address: addressSchema,
  role: roleSchema,
  storeId: z.string().optional().nullable(),
});

// Admin Add Store schema
export const addStoreSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { message: 'Store name is required' })
    .max(100, { message: 'Store name cannot exceed 100 characters' }),
  email: emailSchema,
  address: addressSchema,
  ownerId: z.string().optional().nullable(),
});

// Submit / Modify Rating schema
export const submitRatingSchema = z.object({
  storeId: z.string().min(1, { message: 'Store ID is required' }),
  rating: z
    .number()
    .int({ message: 'Rating must be an integer' })
    .min(1, { message: 'Rating must be between 1 and 5' })
    .max(5, { message: 'Rating must be between 1 and 5' }),
  comment: z.string().trim().max(500, { message: 'Comment cannot exceed 500 characters' }).optional(),
});
