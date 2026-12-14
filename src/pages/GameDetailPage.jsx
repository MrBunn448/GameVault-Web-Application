import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Footer from '../components/Footer';
import { useLibraryContext } from '../context/useLibraryContext';
import { getGameById } from '../services/api';

const STATUS_DISPLAY = {
  PLAYING: 'Playing',
  COMPLETED: 'Completed',
  BACKLOG: 'Backlog',
  DROPPED: 'Dropped',
};

const STATUS_OPTIONS = [
  { value: 'PLAYING', label: 'Playing' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'BACKLOG', label: 'Backlog' },
  { value: 'DROPPED', label: 'Dropped' },
];

export default function GameDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { games, updateGameProgress, deleteGame } = useLibraryContext();

  const [requestState, setRequestState] = useState({
    loadedId: null,
    game: null,
    error: null,
  });
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [failedImageUrl, setFailedImageUrl] = useState(null);

  useEffect(() => {
    let ignore = false;

    getGameById(id)
      .then((data) => {
        if (!ignore) {
          setRequestState({ loadedId: id, game: data, error: null });
        }
      })
      .catch((err) => {
        if (!ignore) {
          setRequestState({
            loadedId: id,
            game: null,
            error: err.message || 'Could not load game details.',
          });
        }
      });

    return () => {
      ignore = true;
    };
  }, [id]);

  const isLoading = requestState.loadedId !== id;
  const game = isLoading ? null : requestState.game;
  const error = isLoading ? null : requestState.error;

  const handleDelete = () => {
    if (!game) return;
    deleteGame(game.id).then((deleted) => {
      if (deleted) {
        navigate('/');
      }
    });
  };

  const handleProgressUpdate = (payload) => {
    if (!game) return;
    setIsUpdating(true);
    updateGameProgress(game.id, payload)
      .then((updated) => {
        setRequestState({ loadedId: id, game: updated, error: null });
      })
      .catch(() => {})
      .finally(() => {
        setIsUpdating(false);
      });
  };

  const rawStatus = (game?.status || 'BACKLOG').toUpperCase();
  const displayStatus = STATUS_DISPLAY[rawStatus] || game?.status;
  const isPlaying = rawStatus === 'PLAYING';
  const playtimeMinutes = game?.playtimeMinutes ?? 0;
  const hours =
    game?.playtimeMinutes != null ? game.playtimeMinutes / 60 : (game?.hours || 0);
  const showHeaderImage =
    Boolean(game?.headerImageUrl) && game.headerImageUrl !== failedImageUrl;

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-5 py-8 sm:px-8 lg:px-16">
      <div>
        <Link
          to="/"
          data-cy="back-to-library-link"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#717171] hover:text-[#242424]"
        >
          ← Back to Library
        </Link>
      </div>

      {isLoading ? (
        <div
          data-cy="detail-loading"
          className="flex min-h-[260px] flex-col items-center justify-center gap-3"
        >
          <div className="size-8 animate-spin rounded-full border-2 border-[#242424] border-t-transparent" />
          <p className="text-[14px] text-[#717171]">Loading game details...</p>
        </div>
      ) : error || !game ? (
        <section
          data-cy="detail-error"
          className="flex min-h-[240px] flex-col items-center justify-center rounded-[6px] border border-dashed border-[#a0a0a0] bg-white p-8 text-center"
        >
          <h1 className="text-[20px] font-semibold text-[#242424]">
            Game not found
          </h1>
          <p className="mt-2 text-[14px] text-[#717171]">
            {error || 'This game could not be found in your library.'}
          </p>
          <Link to="/" className="primary-button mt-5">
            Return to Library
          </Link>
        </section>
      ) : (
        <article
          data-cy="game-detail-card"
          className="overflow-hidden rounded-[6px] border border-[#d3d3d3] bg-white shadow-xs"
        >
          <div className="relative flex h-[240px] w-full items-center justify-center bg-[#e8e8e8] sm:h-[300px]">
            {showHeaderImage ? (
              <img
                src={game.headerImageUrl}
                alt=""
                className="h-full w-full object-cover"
                onError={() => setFailedImageUrl(game.headerImageUrl)}
              />
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 text-[#717171]">
                <span className="text-4xl">🎮</span>
                <span className="text-[12px] font-medium tracking-[1.2px]">
                  COVER IMAGE
                </span>
              </div>
            )}

            <span
              data-cy="detail-status"
              className={`absolute left-5 top-5 flex h-[28px] items-center rounded-[4px] border px-3 text-[12px] font-medium shadow-xs ${
                isPlaying
                  ? 'border-[#242424] bg-[#242424] text-white'
                  : 'border-[#a0a0a0] bg-white text-[#242424]'
              }`}
            >
              {displayStatus}
            </span>
          </div>

          <div className="flex flex-col gap-6 p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1
                  data-cy="detail-title"
                  className="text-[28px] font-semibold leading-tight text-[#242424]"
                >
                  {game.title}
                </h1>
                <p className="mt-1 text-[13px] text-[#717171]">
                  {game.steamAppId
                    ? `Imported from Steam (App #${game.steamAppId})`
                    : `Manual entry (ID #${game.id})`}
                </p>
              </div>

              {isConfirmingDelete ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-cy="detail-cancel-delete-btn"
                    className="secondary-button"
                    onClick={() => setIsConfirmingDelete(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    data-cy="detail-confirm-delete-btn"
                    className="danger-button flex h-10 items-center rounded-[4px] px-4 text-[14px]"
                    onClick={handleDelete}
                  >
                    Confirm Delete
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  data-cy="detail-delete-btn"
                  className="secondary-button text-[#dc2626] hover:border-[#dc2626] hover:bg-red-50"
                  onClick={() => setIsConfirmingDelete(true)}
                >
                  🗑️ Remove from Library
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-[#f0f0f0] pt-6 sm:grid-cols-3">
              <div className="rounded-[6px] border border-[#e5e5e5] bg-[#fafafa] p-4">
                <span className="text-[12px] font-medium text-[#717171]">
                  Playtime
                </span>
                <p
                  data-cy="detail-playtime"
                  className="mt-1 text-[22px] font-semibold text-[#242424]"
                >
                  {hours.toFixed(1)} hrs
                </p>
                <span className="text-[12px] text-[#717171]">
                  {playtimeMinutes} minutes recorded
                </span>
              </div>

              <div className="rounded-[6px] border border-[#e5e5e5] bg-[#fafafa] p-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-medium text-[#717171]">
                    Current Status
                  </span>
                  <select
                    data-cy="detail-status-select"
                    value={rawStatus}
                    disabled={isUpdating}
                    onChange={(e) => handleProgressUpdate({ status: e.target.value })}
                    className="h-9 rounded-[4px] border border-[#d3d3d3] bg-white px-2.5 text-[14px] font-semibold text-[#242424] outline-none focus:border-[#717171] disabled:opacity-50"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>
                <span className="mt-1 inline-block text-[12px] text-[#717171]">
                  Updated in place
                </span>
              </div>

              <div className="rounded-[6px] border border-[#e5e5e5] bg-[#fafafa] p-4">
                <span className="text-[12px] font-medium text-[#717171]">
                  Source
                </span>
                <p className="mt-1 text-[22px] font-semibold text-[#242424]">
                  {game.steamAppId ? 'Steam' : 'Manual'}
                </p>
                <span className="text-[12px] text-[#717171]">
                  {game.steamAppId ? `App ID ${game.steamAppId}` : `Record #${game.id}`}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-3 border-t border-[#f0f0f0] pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-[15px] font-semibold text-[#242424]">
                    Personal Rating (1–10)
                  </h2>
                  <p className="text-[12px] text-[#717171]">
                    {game.personalRating != null
                      ? `Your current score: ${game.personalRating} / 10`
                      : 'No personal rating assigned yet.'}
                  </p>
                </div>
                {game.personalRating != null && (
                  <button
                    type="button"
                    data-cy="detail-rating-clear"
                    disabled={isUpdating}
                    onClick={() => handleProgressUpdate({ clearRating: true })}
                    className="text-[12px] font-medium text-[#717171] hover:text-[#dc2626] hover:underline disabled:opacity-50"
                  >
                    Clear rating
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2" role="group" aria-label="Personal rating 1 to 10">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => {
                  const isSelected = game.personalRating === score;
                  return (
                    <button
                      key={score}
                      type="button"
                      data-cy={`detail-rating-btn-${score}`}
                      disabled={isUpdating}
                      onClick={() => handleProgressUpdate({ personalRating: score })}
                      className={`flex h-9 w-9 items-center justify-center rounded-[4px] border text-[13px] font-semibold transition-colors disabled:opacity-50 ${
                        isSelected
                          ? 'border-[#242424] bg-[#242424] text-white'
                          : 'border-[#d3d3d3] bg-white text-[#242424] hover:border-[#242424] hover:bg-[#f5f5f5]'
                      }`}
                    >
                      {score}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </article>
      )}

      <Footer totalCount={games.length} />
    </div>
  );
}
