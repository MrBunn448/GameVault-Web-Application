import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import LibraryStats from '../components/LibraryStats';
import BackendOfflineAlert from '../components/BackendOfflineAlert';
import Footer from '../components/Footer';
import { useLibraryContext } from '../context/useLibraryContext';

const STATUS_BREAKDOWN = [
  { key: 'PLAYING', label: 'Playing', barClass: 'bg-[#242424]' },
  { key: 'COMPLETED', label: 'Completed', barClass: 'bg-emerald-600' },
  { key: 'BACKLOG', label: 'Backlog', barClass: 'bg-amber-500' },
  { key: 'DROPPED', label: 'Dropped', barClass: 'bg-rose-500' },
];

const RATING_BUCKETS = [
  { key: 'masterpiece', label: '9–10 (Masterpiece)', barClass: 'bg-emerald-600', test: (r) => r >= 9 },
  { key: 'great', label: '7–8 (Great)', barClass: 'bg-[#242424]', test: (r) => r >= 7 && r <= 8 },
  { key: 'average', label: '5–6 (Average)', barClass: 'bg-amber-500', test: (r) => r >= 5 && r <= 6 },
  { key: 'low', label: '1–4 (Low)', barClass: 'bg-rose-500', test: (r) => r >= 1 && r <= 4 },
];

export default function StatsPage() {
  const { games, isLoading, error, loadLibrary } = useLibraryContext();

  const metrics = useMemo(() => {
    const totalGames = games.length;
    const totalHours = games.reduce((sum, g) => {
      const hours = g.playtimeMinutes != null ? g.playtimeMinutes / 60 : (g.hours || 0);
      return sum + hours;
    }, 0);
    const avgHours = totalGames > 0 ? totalHours / totalGames : 0;
    const steamCount = games.filter((g) => Boolean(g.steamAppId)).length;
    const manualCount = totalGames - steamCount;
    const completedCount = games.filter((g) => (g.status || '').toUpperCase() === 'COMPLETED').length;
    const completionRate = totalGames > 0 ? Math.round((completedCount / totalGames) * 100) : 0;

    const ratedGames = games.filter((g) => g.personalRating != null);
    const avgRating =
      ratedGames.length > 0
        ? ratedGames.reduce((sum, g) => sum + g.personalRating, 0) / ratedGames.length
        : null;

    const topPlayed = [...games]
      .sort((a, b) => {
        const hoursA = a.playtimeMinutes != null ? a.playtimeMinutes / 60 : (a.hours || 0);
        const hoursB = b.playtimeMinutes != null ? b.playtimeMinutes / 60 : (b.hours || 0);
        return hoursB - hoursA;
      })
      .slice(0, 5);

    const topRated = [...ratedGames]
      .sort((a, b) => b.personalRating - a.personalRating)
      .slice(0, 5);

    return {
      totalGames,
      totalHours,
      avgHours,
      steamCount,
      manualCount,
      completionRate,
      ratedGames,
      avgRating,
      topPlayed,
      topRated,
    };
  }, [games]);

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-5 py-8 sm:px-8 lg:px-16">
      <section>
        <h1
          data-cy="stats-heading"
          className="text-[28px] font-normal leading-normal text-[#242424]"
        >
          Library statistics
        </h1>
        <p className="mt-1 text-[14px] text-[#717171]">
          An overview of your collection, total playtime, and import sources.
        </p>
      </section>

      <BackendOfflineAlert error={error} onRetry={() => loadLibrary(true)} />

      <LibraryStats items={games} />

      {isLoading ? (
        <div className="flex min-h-[200px] flex-col items-center justify-center gap-3">
          <div className="size-8 animate-spin rounded-full border-2 border-[#242424] border-t-transparent" />
          <p className="text-[14px] text-[#717171]">Calculating statistics...</p>
        </div>
      ) : games.length === 0 ? (
        <section className="flex min-h-[220px] flex-col items-center justify-center rounded-[6px] border border-dashed border-[#a0a0a0] bg-white p-8 text-center">
          <h2 className="text-[17px] font-semibold text-[#242424]">
            No library data yet
          </h2>
          <p className="mt-2 text-[14px] text-[#717171]">
            Add a game manually or import from Steam to view your collection breakdown.
          </p>
          <Link to="/add" className="primary-button mt-4">
            + Add Game
          </Link>
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Playtime & Sources */}
          <section className="flex flex-col gap-5 rounded-[6px] border border-[#d3d3d3] bg-white p-6 shadow-xs">
            <h2 className="text-[17px] font-semibold text-[#242424]">
              Playtime &amp; Sources
            </h2>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-[6px] border border-[#e5e5e5] bg-[#fafafa] p-4">
                <span className="text-[12px] font-medium text-[#717171]">
                  Total Playtime
                </span>
                <p
                  data-cy="stats-total-hours"
                  className="mt-1 text-[24px] font-semibold text-[#242424]"
                >
                  {metrics.totalHours.toFixed(1)} hrs
                </p>
              </div>
              <div className="rounded-[6px] border border-[#e5e5e5] bg-[#fafafa] p-4">
                <span className="text-[12px] font-medium text-[#717171]">
                  Average / Game
                </span>
                <p className="mt-1 text-[24px] font-semibold text-[#242424]">
                  {metrics.avgHours.toFixed(1)} hrs
                </p>
              </div>
              <div className="rounded-[6px] border border-[#e5e5e5] bg-[#fafafa] p-4">
                <span className="text-[12px] font-medium text-[#717171]">
                  Steam Imports
                </span>
                <p className="mt-1 text-[24px] font-semibold text-[#242424]">
                  {metrics.steamCount}
                </p>
              </div>
              <div className="rounded-[6px] border border-[#e5e5e5] bg-[#fafafa] p-4">
                <span className="text-[12px] font-medium text-[#717171]">
                  Manual Entries
                </span>
                <p className="mt-1 text-[24px] font-semibold text-[#242424]">
                  {metrics.manualCount}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 pt-2">
              <h3 className="text-[13px] font-medium text-[#717171]">
                Status distribution
              </h3>
              {STATUS_BREAKDOWN.map(({ key, label, barClass }) => {
                const count = games.filter(
                  (g) => (g.status || '').toUpperCase() === key
                ).length;
                const pct =
                  metrics.totalGames > 0
                    ? Math.round((count / metrics.totalGames) * 100)
                    : 0;
                return (
                  <div key={key} className="flex flex-col gap-1">
                    <div className="flex justify-between text-[12px]">
                      <span className="font-medium text-[#242424]">{label}</span>
                      <span className="text-[#717171]">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#f0f0f0]">
                      <div
                        className={`h-full rounded-full ${barClass}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Top Played & Ratings Analytics (UC-11) */}
          <div className="flex flex-col gap-6">
            <section className="flex flex-col gap-4 rounded-[6px] border border-[#d3d3d3] bg-white p-6 shadow-xs">
              <h2 className="text-[17px] font-semibold text-[#242424]">
                Personal Ratings &amp; Completion
              </h2>

              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-[6px] border border-[#e5e5e5] bg-[#fafafa] p-3">
                  <span className="text-[11px] font-medium text-[#717171]">Average Score</span>
                  <p data-cy="stats-avg-rating" className="mt-1 text-[20px] font-semibold text-[#242424]">
                    {metrics.avgRating != null ? `${metrics.avgRating.toFixed(1)}/10` : '—'}
                  </p>
                </div>
                <div className="rounded-[6px] border border-[#e5e5e5] bg-[#fafafa] p-3">
                  <span className="text-[11px] font-medium text-[#717171]">Rated Games</span>
                  <p className="mt-1 text-[20px] font-semibold text-[#242424]">
                    {metrics.ratedGames.length} / {metrics.totalGames}
                  </p>
                </div>
                <div className="rounded-[6px] border border-[#e5e5e5] bg-[#fafafa] p-3">
                  <span className="text-[11px] font-medium text-[#717171]">Completion Rate</span>
                  <p data-cy="stats-completion-rate" className="mt-1 text-[20px] font-semibold text-[#242424]">
                    {metrics.completionRate}%
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2.5 pt-1">
                {RATING_BUCKETS.map(({ key, label, barClass, test }) => {
                  const count = metrics.ratedGames.filter((g) => test(g.personalRating)).length;
                  const pct =
                    metrics.ratedGames.length > 0
                      ? Math.round((count / metrics.ratedGames.length) * 100)
                      : 0;
                  return (
                    <div key={key} className="flex flex-col gap-1">
                      <div className="flex justify-between text-[12px]">
                        <span className="font-medium text-[#242424]">{label}</span>
                        <span className="text-[#717171]">
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#f0f0f0]">
                        <div className={`h-full rounded-full ${barClass}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {metrics.topRated.length > 0 && (
                <div className="border-t border-[#f0f0f0] pt-3">
                  <h3 className="text-[13px] font-medium text-[#717171]">Highest Rated Games</h3>
                  <ul className="mt-2 divide-y divide-[#f0f0f0]">
                    {metrics.topRated.map((game) => (
                      <li key={game.id} className="flex items-center justify-between gap-4 py-2">
                        <Link
                          to={`/games/${game.id}`}
                          className="truncate text-[13px] font-medium text-[#242424] hover:underline"
                        >
                          {game.title}
                        </Link>
                        <span className="shrink-0 text-[12px] font-semibold text-[#242424]">
                          ★ {game.personalRating}/10
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            <section className="flex flex-col gap-4 rounded-[6px] border border-[#d3d3d3] bg-white p-6 shadow-xs">
              <h2 className="text-[17px] font-semibold text-[#242424]">
                Most Played Games
              </h2>
              <ul className="divide-y divide-[#f0f0f0]">
                {metrics.topPlayed.map((game, index) => {
                  const hours =
                    game.playtimeMinutes != null
                      ? game.playtimeMinutes / 60
                      : (game.hours || 0);
                  return (
                    <li
                      key={game.id}
                      className="flex items-center justify-between gap-4 py-3 first:pt-1 last:pb-1"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#f0f0f0] text-[12px] font-semibold text-[#242424]">
                          {index + 1}
                        </span>
                        <Link
                          to={`/games/${game.id}`}
                          className="truncate text-[14px] font-medium text-[#242424] hover:underline"
                        >
                          {game.title}
                        </Link>
                      </div>
                      <span className="shrink-0 text-[13px] text-[#717171]">
                        {hours.toFixed(1)} hrs
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>
        </div>
      )}

      <Footer totalCount={games.length} />
    </div>
  );
}
