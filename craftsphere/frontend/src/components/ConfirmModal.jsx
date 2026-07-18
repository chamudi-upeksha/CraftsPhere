/**
 * @file ConfirmModal.jsx
 * @description Component that renders a generic confirmation modal dialog.
 */

import React from "react";

/**
 * ConfirmModal Component
 *
 * Renders a modal that overlays the screen to ask the user to confirm or cancel an action.
 *
 * @param {Object} props - The component properties.
 * @param {boolean} props.isOpen - Determines if the modal should be visible.
 * @param {string} [props.title='Are you sure?'] - The title text of the modal.
 * @param {string} [props.message='This action cannot be undone.'] - The detailed message of the modal.
 * @param {Function} props.onConfirm - Callback function executed when the user confirms.
 * @param {Function} props.onCancel - Callback function executed when the user cancels or dismisses the modal.
 * @returns {JSX.Element|null} The rendered ConfirmModal component or null if not open.
 */
const ConfirmModal = ({
  isOpen,
  title = "Are you sure?",
  message = "This action cannot be undone.",
  onConfirm,
  onCancel,
}) => {
  // If the modal is not set to be open, render nothing
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      {/* Backdrop overlay that darkens the background and allows clicking outside to cancel */}
      <div
        className="fixed inset-0 bg-text bg-opacity-40 backdrop-blur-sm transition-opacity"
        onClick={onCancel}
      />

      {/* Main Modal Content Container */}
      <div className="bg-background border border-surface border-opacity-80 rounded-2xl shadow-2xl p-6 max-w-sm w-full z-10 transform transition-all animate-scale-up">
        {/* Modal Title and Message */}
        <h3 className="font-serif font-bold text-lg text-text mb-2">{title}</h3>
        <p className="text-sm text-secondary mb-6 leading-relaxed">{message}</p>

        {/* Action Buttons Container */}
        <div className="flex justify-end space-x-3">
          {/* Cancel Button */}
          <button
            onClick={onCancel}
            className="px-4 py-2 border border-surface text-secondary hover:text-text rounded-full text-xs font-semibold uppercase tracking-wider transition"
          >
            Cancel
          </button>

          {/* Confirm Button */}
          <button
            onClick={onConfirm}
            className="px-5 py-2 bg-error hover:bg-opacity-90 text-background rounded-full text-xs font-semibold uppercase tracking-wider transition"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
