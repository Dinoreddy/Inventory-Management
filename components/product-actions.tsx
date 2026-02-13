"use client";

import { useState } from "react";
import { deleteProduct } from "@/lib/actions/products";
import DeleteConfirmDialog from "./delete-confirm-dialog";
import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import { useToast } from "@/contexts/toast-context";
import { useRouter } from "next/navigation";

interface ProductActionsProps {
  productId: string;
  productName: string;
}

export default function ProductActions({
  productId,
  productName,
}: ProductActionsProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const { showToast } = useToast();
  const router = useRouter();

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const formData = new FormData();
      formData.append("id", productId);
      const result = await deleteProduct(formData);

      if (result.success) {
        showToast(result.message || "Product deleted successfully", "success");
        setShowDeleteDialog(false);
        router.refresh(); // Refresh the page data
      } else {
        showToast(result.error || "Failed to delete product", "error");
        setIsDeleting(false);
      }
    } catch (error) {
      console.error("Failed to delete product:", error);
      showToast("An unexpected error occurred", "error");
      setIsDeleting(false);
    }
  };

  return (
    <>
      <div className="flex gap-2">
        <Link
          href={`/edit-product/${productId}`}
          className="inline-flex items-center gap-1 px-3 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200 transition-colors"
        >
          <Pencil className="h-4 w-4" />
          Edit
        </Link>
        <button
          onClick={() => setShowDeleteDialog(true)}
          disabled={isDeleting}
          className="inline-flex items-center gap-1 px-3 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
        >
          <Trash2 className="h-4 w-4" />
          {isDeleting ? "Deleting..." : "Delete"}
        </button>
      </div>

      <DeleteConfirmDialog
        productName={productName}
        isOpen={showDeleteDialog}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteDialog(false)}
      />
    </>
  );
}
