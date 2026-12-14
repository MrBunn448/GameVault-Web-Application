import React, { useMemo, useState } from 'react';
import LibraryStats from '../components/LibraryStats';
import BackendOfflineAlert from '../components/BackendOfflineAlert';
import FilterBar from '../components/FilterBar';
import LibraryGrid from '../components/LibraryGrid';
import Footer from '../components/Footer';
import { useLibraryContext } from '../context/useLibraryContext';

export default function LibraryPage({ onOpenAddModal }) {
  const { games, isLoading, error, loadLibrary, updateGameProgress, deleteGame } = useLibraryContext();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('id-desc');

  const visibleGames = useMemo(() => {
    let result = [...games];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((g) => g.title?.toLowerCase().includes(q));
    }

    if (statusFilter !== 'ALL') {
      result = result.filter(
        (g) => (g.status || '').toUpperCase() === statusFilter
      );
    }

    result.sort((a, b) => {
      const hoursA =
        a.playtimeMinutes != null ? a.playtimeMinutes / 60 : (a.hours || 0);
      const hoursB =
        b.playtimeMinutes != null ? b.playtimeMinutes / 60 : (b.hours || 0);

      switch (sortBy) {
        case 'title-asc':
          return (a.title || '').localeCompare(b.title || '');
        case 'title-desc':
          return (b.title || '').localeCompare(a.title || '');
        case 'hours-desc':
          return hoursB - hoursA;
        case 'hours-asc':
          return hoursA - hoursB;
        case 'id-desc':
        default:
          return (b.id || 0) - (a.id || 0);
      }
    });

    return result;
  }, [games, searchQuery, statusFilter, sortBy]);

  const isFiltered = searchQuery.trim().length > 0 || statusFilter !== 'ALL';

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-5 py-8 sm:px-8 lg:px-16">
      {/* Page Header */}
      <section>
        <h1
          data-cy="library-heading"
          className="text-[28px] font-normal leading-normal text-[#242424]"
        >
          Your library
        </h1>
        <p className="mt-1 text-[14px] text-[#717171]">
          Every game, in one place. Keep track of what you’re playing and what’s next.
        </p>
      </section>

      {/* Overview Stats */}
      <LibraryStats items={games} />

      {/* Backend Unreachable Alert */}
      <BackendOfflineAlert error={error} onRetry={() => loadLibrary(true)} />

      {/* Filter & Sort Controls */}
      <FilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        sortBy={sortBy}
        onSortChange={setSortBy}
        itemsCount={games.length}
      />

      {/* Games Grid & Empty State */}
      <LibraryGrid
        isLoading={isLoading}
        visibleGames={visibleGames}
        isFiltered={isFiltered}
        onOpenAddModal={onOpenAddModal}
        onUpdateGame={updateGameProgress}
        onDeleteGame={deleteGame}
      />

      {/* Page Footer */}
      <Footer totalCount={games.length} visibleCount={visibleGames.length} />
    </div>
  );
}
