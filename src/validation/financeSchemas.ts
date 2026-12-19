import { z } from 'zod'
import type { CategoryInput, TransactionInput } from '../types/finance'
import { roundCurrency } from '../utils/formatters'

export const transactionTypeSchema = z.enum(['expense', 'income'])

function isValidCalendarDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) {
    return false
  }
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  )
}

export const isoDateSchema = z
  .string()
  .trim()
  .refine(isValidCalendarDate, 'Please enter a valid date (YYYY-MM-DD)')

export const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, 'Color must be a 6-digit hex code')

export function normalizeTags(tags: readonly string[]): string[] {
  const seen = new Set<string>()
  const normalized: string[] = []
  for (const rawTag of tags) {
    const trimmed = rawTag.trim()
    if (!trimmed) {
      continue
    }
    const key = trimmed.toLowerCase()
    if (!seen.has(key)) {
      seen.add(key)
      normalized.push(trimmed)
    }
  }
  return normalized
}

const tagsSchema = z
  .array(z.string().max(30, 'Tag must be 30 characters or less'))
  .max(10, 'You can add up to 10 tags per transaction')
  .transform((tags) => normalizeTags(tags))

export const categorySchema = z.object({
  id: z.string().trim().min(1),
  name: z.string().trim().min(1, 'Category name is required').max(40),
  type: transactionTypeSchema,
  color: hexColorSchema,
  isDefault: z.boolean(),
})

export const categoryInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Category name is required')
    .max(40, 'Category name must be 40 characters or less'),
  type: transactionTypeSchema,
  color: hexColorSchema,
})

export const transactionSchema = z.object({
  id: z.string().trim().min(1),
  type: transactionTypeSchema,
  amount: z
    .number()
    .finite('Amount must be a valid number')
    .positive('Amount must be greater than ₹0')
    .max(1_000_000_000, 'Amount exceeds maximum limit')
    .transform((val) => roundCurrency(val)),
  categoryId: z.string().trim().min(1, 'Category is required'),
  date: isoDateSchema,
  note: z
    .string()
    .trim()
    .max(200, 'Note must be 200 characters or less'),
  tags: tagsSchema,
  createdAt: z.string().trim().min(1),
  updatedAt: z.string().trim().min(1),
})

export const transactionInputSchema = z.object({
  type: transactionTypeSchema,
  amount: z
    .number({ message: 'Amount must be a valid number' })
    .finite('Amount must be a valid number')
    .positive('Amount must be greater than ₹0')
    .max(1_000_000_000, 'Amount exceeds maximum limit')
    .transform((val) => roundCurrency(val)),
  categoryId: z.string().trim().min(1, 'Category is required'),
  date: isoDateSchema,
  note: z
    .string()
    .trim()
    .max(200, 'Note must be 200 characters or less'),
  tags: tagsSchema,
})

export const storageDataSchema = z.object({
  version: z.literal(1),
  transactions: z.array(transactionSchema),
  categories: z.array(categorySchema),
  budgets: z.record(z.string().regex(/^\d{4}-\d{2}$/), z.number().finite().nonnegative()).optional().default({}),
})

export type ValidationResult<T> =
  | { success: true; data: T }
  | { success: false; errors: Record<string, string> }

function formatZodIssues(
  issues: readonly z.core.$ZodIssue[],
): Record<string, string> {
  const errors: Record<string, string> = {}
  for (const issue of issues) {
    const field = issue.path.length > 0 ? String(issue.path[0]) : 'form'
    if (!(field in errors)) {
      errors[field] = issue.message
    }
  }
  return errors
}

export function validateTransactionInput(
  input: unknown,
): ValidationResult<TransactionInput> {
  const parsed = transactionInputSchema.safeParse(input)
  if (!parsed.success) {
    return {
      success: false,
      errors: formatZodIssues(parsed.error.issues),
    }
  }
  return {
    success: true,
    data: parsed.data,
  }
}

export function validateCategoryInput(
  input: unknown,
): ValidationResult<CategoryInput> {
  const parsed = categoryInputSchema.safeParse(input)
  if (!parsed.success) {
    return {
      success: false,
      errors: formatZodIssues(parsed.error.issues),
    }
  }
  return {
    success: true,
    data: parsed.data,
  }
}
