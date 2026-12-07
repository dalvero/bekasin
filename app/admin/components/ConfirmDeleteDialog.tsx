"use client";

import { FiAlertTriangle, FiLoader } from "react-icons/fi";

interface ConfirmDeleteDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
  title?: string;
  itemName?: string | null;
  itemType?: string;
  isDeleting?: boolean;
}

export default function ConfirmDeleteDialog({
  isOpen,
  onClose,
  onConfirm,
  title = "Konfirmasi Hapus",
  itemName,
  itemType = "data",
  isDeleting = false,
}: ConfirmDeleteDialogProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[1000] bg-black/30 flex items-center justify-center p-4"
      onClick={() => !isDeleting && onClose()}
    >
      <div
        className="bg-white rounded-xl shadow-xl p-5 w-full max-w-sm border border-gray-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 flex items-center justify-center h-9 w-9 rounded-full bg-red-100">
            <FiAlertTriangle
              className="h-4 w-4 text-red-600"
              aria-hidden="true"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
            <p className="mt-1 text-xs text-gray-600 leading-relaxed">
              Apakah Anda yakin ingin menghapus {itemType}{" "}
              {itemName ? (
                <span className="font-semibold text-gray-800">
                  &ldquo;{itemName}&rdquo;
                </span>
              ) : (
                "ini"
              )}
              ? Tindakan ini tidak dapat dibatalkan.
            </p>
          </div>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            disabled={isDeleting}
            onClick={onClose}
            className="cursor-pointer px-3.5 py-1.5 rounded-lg text-xs font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={onConfirm}
            className="cursor-pointer inline-flex items-center px-3.5 py-1.5 rounded-lg text-xs font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-50"
          >
            {isDeleting && (
              <FiLoader className="animate-spin -ml-0.5 mr-1.5 h-3.5 w-3.5" />
            )}
            {isDeleting ? "Menghapus..." : "Ya, Hapus"}
          </button>
        </div>
      </div>
    </div>
  );
}
