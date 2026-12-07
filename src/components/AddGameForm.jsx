import React, { useState } from 'react';

const STATUS_OPTIONS = [
  { value: 'PLAYING', label: 'Playing' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'BACKLOG', label: 'Backlog' },
  { value: 'DROPPED', label: 'Dropped' },
];

/**
 * Shared form tabs for manually adding a game or importing from Steam Web API.
 * Used by both AddGameModal and AddGamePage.
 */
export default function AddGameForm({
  onSave,
  onImportSteam,
  onSuccess,
  onCancel,
  cancelLabel = 'Cancel',
  onSubmittingChange,
}) {
  const [mode, setMode] = useState('manual');
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState('PLAYING');
  const [hours, setHours] = useState('');
  const [headerImageUrl, setHeaderImageUrl] = useState('');
  const [steamId, setSteamId] = useState('');

  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateSubmitting = (value) => {
    setIsSubmitting(value);
    if (onSubmittingChange) {
      onSubmittingChange(value);
    }
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Game title is required.');
      return;
    }

    updateSubmitting(true);
    setError(null);

    const parsedHours = parseFloat(hours) || 0;
    const playtimeMinutes = Math.round(parsedHours * 60);

    onSave({
      title: title.trim(),
      status,
      playtimeMinutes,
      headerImageUrl: headerImageUrl.trim() || null,
    })
      .then(() => {
        if (onSuccess) {
          onSuccess();
        }
      })
      .catch((err) => {
        setError(err.message || 'Failed to add game.');
      })
      .finally(() => {
        updateSubmitting(false);
      });
  };

  const handleSteamSubmit = (e) => {
    e.preventDefault();
    if (!steamId.trim()) {
      setError('Steam ID or vanity username is required.');
      return;
    }

    updateSubmitting(true);
    setError(null);

    onImportSteam(steamId.trim())
      .then(() => {
        if (onSuccess) {
          onSuccess();
        }
      })
      .catch((err) => {
        setError(err.message || 'Failed to import games from Steam.');
      })
      .finally(() => {
        updateSubmitting(false);
      });
  };

  return (
    <>
      {/* Tab switcher: Manual vs Steam */}
      <div className="mt-4 flex gap-1 rounded-[4px] bg-[#f0f0f0] p-1">
        <button
          type="button"
          data-cy="tab-manual-btn"
          className={`flex-1 rounded-[3px] py-1.5 text-[13px] font-medium transition-colors ${
            mode === 'manual'
              ? 'bg-white text-[#242424] shadow-xs'
              : 'text-[#717171] hover:text-[#242424]'
          }`}
          onClick={() => {
            setMode('manual');
            setError(null);
          }}
          disabled={isSubmitting}
        >
          ✏️ Manual Entry
        </button>
        <button
          type="button"
          data-cy="tab-steam-btn"
          className={`flex-1 rounded-[3px] py-1.5 text-[13px] font-medium transition-colors ${
            mode === 'steam'
              ? 'bg-white text-[#242424] shadow-xs'
              : 'text-[#717171] hover:text-[#242424]'
          }`}
          onClick={() => {
            setMode('steam');
            setError(null);
          }}
          disabled={isSubmitting}
        >
          ☁️ Steam Web API
        </button>
      </div>

      {error && (
        <div
          data-cy="modal-error-message"
          className="mt-4 rounded-[4px] border border-[#fca5a5] bg-[#fef2f2] px-3 py-2 text-[13px] text-[#b91c1c]"
        >
          ⚠️ {error}
        </div>
      )}

      {mode === 'manual' ? (
        <form onSubmit={handleManualSubmit} className="mt-5 grid gap-4">
          <label className="form-field">
            <span>Game Title *</span>
            <input
              autoFocus
              data-cy="game-title-input"
              placeholder="e.g. Baldur’s Gate 3, Hades"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isSubmitting}
            />
          </label>

          <div className="grid grid-cols-2 gap-4">
            <label className="form-field">
              <span>Status</span>
              <select
                data-cy="game-status-select"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                disabled={isSubmitting}
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span>Hours played</span>
              <input
                type="number"
                data-cy="game-hours-input"
                min="0"
                step="0.1"
                placeholder="0.0"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                disabled={isSubmitting}
              />
            </label>
          </div>

          <label className="form-field">
            <span>Cover Image URL (optional)</span>
            <input
              type="url"
              data-cy="game-image-input"
              placeholder="https://..."
              value={headerImageUrl}
              onChange={(e) => setHeaderImageUrl(e.target.value)}
              disabled={isSubmitting}
            />
          </label>

          <div className="mt-4 flex justify-end gap-3 pt-2">
            {onCancel && (
              <button
                type="button"
                className="secondary-button"
                onClick={onCancel}
                disabled={isSubmitting}
              >
                {cancelLabel}
              </button>
            )}
            <button
              type="submit"
              data-cy="submit-game-btn"
              className="primary-button"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Saving...' : 'Add Game'}
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleSteamSubmit} className="mt-5 grid gap-4">
          <label className="form-field">
            <span>Steam ID or Profile URL *</span>
            <input
              autoFocus
              data-cy="steam-id-input"
              placeholder="e.g. 76561198000000000 or custom vanity URL"
              required
              value={steamId}
              onChange={(e) => setSteamId(e.target.value)}
              disabled={isSubmitting}
            />
          </label>
          <p className="text-[12px] text-[#717171]">
            Imports all owned games, cover artworks, and recorded playtimes from Valve&apos;s Steam Web API directly into MySQL.
          </p>

          <div className="mt-4 flex justify-end gap-3 pt-2">
            {onCancel && (
              <button
                type="button"
                className="secondary-button"
                onClick={onCancel}
                disabled={isSubmitting}
              >
                {cancelLabel}
              </button>
            )}
            <button
              type="submit"
              data-cy="submit-steam-btn"
              className="primary-button"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Syncing...' : 'Sync Steam Library'}
            </button>
          </div>
        </form>
      )}
    </>
  );
}
