import { z } from 'zod';

export const buttonVariantSchema = z.enum(['solid', 'outline', 'soft', 'ghost']).optional();
export const buttonSizeSchema = z.enum(['sm', 'md', 'lg']).optional();

export const copyButtonPropsSchema = z.object({
  label: z.string(),
  text: z.string(),
  variant: buttonVariantSchema,
  size: buttonSizeSchema,
  icon: z.string().optional(),
  block: z.boolean().optional(),
});

export const downloadButtonPropsSchema = z.object({
  label: z.string(),
  filename: z.string(),
  content: z.string(),
  mime: z.string().optional(),
  variant: buttonVariantSchema,
  size: buttonSizeSchema,
  icon: z.string().optional(),
});
