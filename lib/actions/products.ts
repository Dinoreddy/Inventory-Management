"use server";

import { redirect } from "next/navigation";
import { getUserData } from "../auth/auth";
import prisma from "../db";
import { ProductSchema } from "../schemas/product";
import { revalidatePath } from "next/cache";

export type ActionResult = {
  success: boolean;
  message?: string;
  error?: string;
};

export async function deleteProduct(formData: FormData): Promise<ActionResult> {
  try {
    const user = await getUserData();
    const id = String(formData.get("id") || "");

    await prisma.product.deleteMany({
      where: { id: id, userId: user.id },
    });

    revalidatePath("/inventory");
    return { success: true, message: "Product deleted successfully" };
  } catch (error: any) {
    console.error("Delete error:", error);
    return { success: false, error: "Failed to delete product" };
  }
}

export async function createProduct(formData: FormData): Promise<ActionResult> {
  try {
    const user = await getUserData();

    const parsed = ProductSchema.safeParse({
      name: formData.get("name"),
      price: formData.get("price"),
      quantity: formData.get("quantity"),
      sku: formData.get("sku") || undefined,
      lowStockAt: formData.get("lowStockAt") || undefined,
    });

    if (!parsed.success) {
      console.error("Validation errors:", parsed.error.issues);
      return {
        success: false,
        error: `Validation failed: ${parsed.error.issues.map((e) => e.message).join(", ")}`,
      };
    }

    await prisma.product.create({
      data: {
        name: parsed.data.name,
        price: parsed.data.price, // Prisma will handle the Decimal conversion
        quantity: parsed.data.quantity,
        sku: parsed.data.sku,
        lowStockAt: parsed.data.lowStockAt,
        userId: user.id,
      },
    });

    return { success: true, message: "Product created successfully" };
  } catch (error: any) {
    console.error("Database error:", error);

    // Check for unique constraint violation on SKU
    if (error.code === "P2002" && error.meta?.target?.includes("sku")) {
      return {
        success: false,
        error:
          "A product with this SKU already exists. Please use a different SKU.",
      };
    }

    return { success: false, error: "Failed to create product" };
  }
}

export async function updateProduct(
  id: string,
  formData: FormData,
): Promise<ActionResult> {
  try {
    const user = await getUserData();

    const parsed = ProductSchema.safeParse({
      name: formData.get("name"),
      price: formData.get("price"),
      quantity: formData.get("quantity"),
      sku: formData.get("sku") || undefined,
      lowStockAt: formData.get("lowStockAt") || undefined,
    });

    if (!parsed.success) {
      console.error("Validation errors:", parsed.error.issues);
      return {
        success: false,
        error: `Validation failed: ${parsed.error.issues.map((e) => e.message).join(", ")}`,
      };
    }

    // Verify product exists and belongs to user
    const existingProduct = await prisma.product.findFirst({
      where: { id, userId: user.id },
    });

    if (!existingProduct) {
      return {
        success: false,
        error: "Product not found or you don't have permission to edit it.",
      };
    }

    await prisma.product.update({
      where: { id },
      data: {
        name: parsed.data.name,
        price: parsed.data.price,
        quantity: parsed.data.quantity,
        sku: parsed.data.sku,
        lowStockAt: parsed.data.lowStockAt,
      },
    });

    return { success: true, message: "Product updated successfully" };
  } catch (error: any) {
    console.error("Database error:", error);

    // Check for unique constraint violation on SKU
    if (error.code === "P2002" && error.meta?.target?.includes("sku")) {
      return {
        success: false,
        error:
          "A product with this SKU already exists. Please use a different SKU.",
      };
    }

    return {
      success: false,
      error: error.message || "Failed to update product",
    };
  }
}
