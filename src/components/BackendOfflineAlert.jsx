import React from 'react';

export default function BackendOfflineAlert({ error, onRetry }) {
  if (!error) return null;

  return (
    <div
      data-cy="backend-offline-alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-amber-300 bg-amber-50 p-4 text-[14px] text-amber-900"
    >
      <div className="flex items-center gap-2">
        <span>⚠️</span>
        <span>
          <strong>Backend Unreachable:</strong> {error}
        </span>
      </div>
      <button
        type="button"
        className="secondary-button h-8 px-3 text-[12px]"
        onClick={onRetry}
      >
        Retry Connection
      </button>
    </div>
  );
}
