import React from 'react';

const ConfirmModal = ({ isOpen, title = 'Are you sure?', message = 'This action cannot be undone.', onConfirm, onCancel }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-text bg-opacity-40 backdrop-blur-sm transition-opacity" 
        onClick={onCancel}
      />

      {/* Modal Content */}
      <div className="bg-background border border-surface border-opacity-80 rounded-2xl shadow-2xl p-6 max-w-sm w-full z-10 transform transition-all animate-scale-up">
        <h3 className="font-serif font-bold text-lg text-text mb-2">{title}</h3>
        <p className="text-sm text-secondary mb-6 leading-relaxed">{message}</p>
        
        <div className="flex justify-end space-x-3">
          <button
            onClick={onCancel}
            className="px-4 py-2 border border-surface text-secondary hover:text-text rounded-full text-xs font-semibold uppercase tracking-wider transition"
          >
            Cancel
          </button>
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
