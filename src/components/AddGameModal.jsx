import React, { useEffect, useState } from 'react';
import AddGameForm from './AddGameForm';

export default function AddGameModal({ isOpen, onClose, onSave, onImportSteam }) {
  if (!isOpen) return null;

  return (
    <AddGameDialog
      onClose={onClose}
      onSave={onSave}
      onImportSteam={onImportSteam}
    />
  );
}

function AddGameDialog({ onClose, onSave, onImportSteam }) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSubmitting, onClose]);

  return (
    <div
      aria-labelledby="add-game-title"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-5 backdrop-blur-xs"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
      role="dialog"
    >
      <div
        data-cy="add-game-modal"
        className="w-full max-w-[480px] rounded-[6px] border border-[#d3d3d3] bg-white p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="add-game-title"
              data-cy="modal-heading"
              className="text-[22px] font-semibold text-[#242424]"
            >
              Add a game
            </h2>
            <p className="mt-1 text-[14px] text-[#717171]">
              Add a title to your local GameVault library.
            </p>
          </div>
          <button
            type="button"
            data-cy="modal-close-btn"
            className="text-[18px] text-[#717171] hover:text-[#242424]"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close dialog"
          >
            ✕
          </button>
        </div>

        <AddGameForm
          onSave={onSave}
          onImportSteam={onImportSteam}
          onSuccess={onClose}
          onCancel={onClose}
          onSubmittingChange={setIsSubmitting}
        />
      </div>
    </div>
  );
}
