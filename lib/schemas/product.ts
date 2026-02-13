import { z } from "zod";

// Schema for server actions (accepts strings from FormData and coerces to numbers)
export const ProductSchema = z.object({
  name: z.string().min(1, "Name is required"),
  price: z.coerce.number().nonnegative("Price must be non-negative"),
  quantity: z.coerce.number().int().min(0, "Quantity must be non-negative"),
  sku: z
    .string()
    .transform((val) => val || undefined)
    .optional(),
  lowStockAt: z.coerce.number().int().min(0).optional(),
});

// Schema for client-side form validation (expects strings from input fields)
export const ProductFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  price: z
    .string()
    .min(1, "Price is required")
    .refine((val) => !isNaN(Number(val)) && Number(val) >= 0, {
      message: "Price must be non-negative",
    }),
  quantity: z
    .string()
    .min(1, "Quantity is required")
    .refine(
      (val) =>
        !isNaN(Number(val)) &&
        Number(val) >= 0 &&
        Number.isInteger(Number(val)),
      {
        message: "Quantity must be a non-negative integer",
      },
    ),
  sku: z
    .string()
    .transform((val) => val || undefined)
    .optional(),
  lowStockAt: z
    .string()
    .optional()
    .refine(
      (val) =>
        !val ||
        (!isNaN(Number(val)) &&
          Number(val) >= 0 &&
          Number.isInteger(Number(val))),
      {
        message: "Low stock threshold must be a non-negative integer",
      },
    ),
});
