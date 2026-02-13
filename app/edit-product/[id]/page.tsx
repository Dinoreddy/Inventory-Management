"use client";

import { updateProduct } from "@/lib/actions/products";
import { ProductFormSchema } from "@/lib/schemas/product";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useToast } from "@/contexts/toast-context";

type ProductFormData = z.infer<typeof ProductFormSchema>;

interface EditProductPageProps {
  params: Promise<{ id: string }>;
}

export default function EditProductPage({ params }: EditProductPageProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [productId, setProductId] = useState<string>("");
  const { showToast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<ProductFormData>({
    resolver: zodResolver(ProductFormSchema),
  });

  useEffect(() => {
    async function loadProduct() {
      const resolvedParams = await params;
      setProductId(resolvedParams.id);

      try {
        const response = await fetch(`/api/products/${resolvedParams.id}`);
        if (!response.ok) throw new Error("Failed to load product");

        const product = await response.json();

        // Pre-populate form with existing product data
        setValue("name", product.name);
        setValue("price", product.price.toString());
        setValue("quantity", product.quantity.toString());
        if (product.sku) setValue("sku", product.sku);
        if (product.lowStockAt)
          setValue("lowStockAt", product.lowStockAt.toString());

        setIsLoading(false);
      } catch (error) {
        console.error("Failed to load product:", error);
        showToast("Failed to load product", "error");
        router.push("/inventory");
      }
    }

    loadProduct();
  }, [params, router, setValue, showToast]);

  const onSubmit = async (data: ProductFormData) => {
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("name", data.name);
      formData.append("price", data.price);
      formData.append("quantity", data.quantity);
      if (data.sku) formData.append("sku", data.sku);
      if (data.lowStockAt) formData.append("lowStockAt", data.lowStockAt);

      const result = await updateProduct(productId, formData);

      if (result.success) {
        showToast(result.message || "Product updated successfully", "success");
        router.push("/inventory");
      } else {
        showToast(result.error || "Failed to update product", "error");
        setIsSubmitting(false);
      }
    } catch (error) {
      console.error("Failed to update product:", error);
      showToast("An unexpected error occurred", "error");
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <>
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">
              Edit Product
            </h1>
            <p className="text-sm text-gray-500">
              Update product details in your inventory.
            </p>
          </div>
        </div>
      </div>

      <div className="lg:w-1/2 bg-white rounded-lg border border-gray-100 shadow-sm p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Product Name */}
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Product Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="name"
              {...register("name")}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent ${
                errors.name ? "border-red-500" : "border-gray-200"
              }`}
              placeholder="Enter product name"
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-500">{errors.name.message}</p>
            )}
          </div>

          {/* SKU */}
          <div>
            <label
              htmlFor="sku"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              SKU (Stock Keeping Unit)
            </label>
            <input
              type="text"
              id="sku"
              {...register("sku")}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent ${
                errors.sku ? "border-red-500" : "border-gray-200"
              }`}
              placeholder="Enter SKU (optional)"
            />
            {errors.sku && (
              <p className="mt-1 text-sm text-red-500">{errors.sku.message}</p>
            )}
          </div>

          {/* Price and Quantity */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="price"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Price ($) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                id="price"
                step="0.01"
                {...register("price")}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent ${
                  errors.price ? "border-red-500" : "border-gray-200"
                }`}
                placeholder="0.00"
              />
              {errors.price && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.price.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="quantity"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Quantity <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                id="quantity"
                {...register("quantity")}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent ${
                  errors.quantity ? "border-red-500" : "border-gray-200"
                }`}
                placeholder="0"
              />
              {errors.quantity && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.quantity.message}
                </p>
              )}
            </div>
          </div>

          {/* Low Stock Alert */}
          <div>
            <label
              htmlFor="lowStockAt"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Low Stock Alert Threshold
            </label>
            <input
              type="number"
              id="lowStockAt"
              {...register("lowStockAt")}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent ${
                errors.lowStockAt ? "border-red-500" : "border-gray-200"
              }`}
              placeholder="Alert when stock falls below this number (optional)"
            />
            {errors.lowStockAt && (
              <p className="mt-1 text-sm text-red-500">
                {errors.lowStockAt.message}
              </p>
            )}
          </div>

          {/* Submit Button */}
          <div className="flex gap-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 px-6 py-3 bg-gray-900 text-white font-medium rounded-lg hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isSubmitting ? "Updating..." : "Update Product"}
            </button>
            <button
              type="button"
              onClick={() => router.push("/inventory")}
              className="px-6 py-3 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
