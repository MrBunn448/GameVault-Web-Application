import React from 'react';
import { Link, NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/', label: 'Library', end: true, cy: 'nav-library' },
  { to: '/add', label: 'Add & Steam Sync', end: false, cy: 'nav-add' },
  { to: '/stats', label: 'Statistics', end: false, cy: 'nav-stats' },
];

export default function Navbar({
  user,
  isAuthenticated,
  isAdmin,
  onLogout,
  onOpenAddModal,
  isConnected,
  onRefresh,
  isRefreshing = false,
  gamesCount = 0,
  onOpenClearModal,
}) {
  const navItems = isAdmin
    ? [...NAV_ITEMS, { to: '/admin', label: 'Admin', end: false, cy: 'nav-admin' }]
    : NAV_ITEMS;

  return (
    <header className="flex min-h-[88px] flex-wrap items-center justify-between gap-4 border-b border-[#d3d3d3] bg-white px-6 py-4 lg:px-16">
      <div className="flex flex-wrap items-center gap-6">
        <Link to="/" className="flex shrink-0 items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-[4px] border-[1.5px] border-[#242424] text-[18px]">
            🎮
          </div>
          <div className="flex flex-col">
            <span
              data-cy="app-title"
              className="text-[22px] font-bold tracking-[-0.5px] text-[#242424]"
            >
              GameVault
            </span>
          </div>
        </Link>

        {isAuthenticated && (
          <nav aria-label="Primary navigation" className="flex items-center gap-1">
            {navItems.map(({ to, label, end, cy }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                data-cy={cy}
                className={({ isActive }) =>
                  `rounded-[4px] px-3 py-1.5 text-[14px] transition-colors ${
                    isActive
                      ? 'bg-[#242424] font-semibold text-white'
                      : 'text-[#717171] hover:bg-[#f5f5f5] hover:text-[#242424]'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        )}
      </div>

      {isAuthenticated ? (
        <div className="flex flex-wrap items-center justify-end gap-3">
          <div
            data-cy="connection-status"
            className="hidden items-center gap-2 pr-1 text-[12px] text-[#717171] sm:flex lg:pr-2"
          >
            <span
              className={`inline-block size-2 rounded-full ${
                isConnected ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'
              }`}
            />
            <span>{isConnected ? 'Connected' : 'Offline'}</span>
          </div>

          <button
            data-cy="refresh-btn"
            className="secondary-button"
            disabled={isRefreshing}
            onClick={onRefresh}
            type="button"
            title="Refresh library from database"
          >
            <span className={isRefreshing ? 'animate-spin inline-block' : 'inline-block'}>
              🔄
            </span>
            <span className="hidden sm:inline">Refresh</span>
          </button>

          {gamesCount > 0 && onOpenClearModal && (
            <button
              data-cy="reset-data-btn"
              className="secondary-button text-[#dc2626] hover:border-[#dc2626] hover:bg-red-50"
              onClick={onOpenClearModal}
              type="button"
              title="Delete all stored games from your library"
            >
              <span>🗑️</span>
              <span className="hidden sm:inline">Reset Data</span>
            </button>
          )}

          <button
            data-cy="add-game-btn"
            className="primary-button"
            onClick={onOpenAddModal}
            type="button"
            title="Add a game to your library"
          >
            <span>➕</span>
            <span className="hidden min-[430px]:inline">Add Game</span>
          </button>

          <div className="flex items-center gap-2 border-l border-[#e5e5e5] pl-3">
            <span
              data-cy="nav-username"
              className="text-[13px] font-medium text-[#242424]"
            >
              {user?.username}
            </span>
            <button
              type="button"
              data-cy="logout-btn"
              onClick={onLogout}
              className="secondary-button"
            >
              Log Out
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-3">
          <NavLink to="/login" data-cy="nav-login" className="secondary-button">
            Sign In
          </NavLink>
          <NavLink to="/register" data-cy="nav-register" className="primary-button">
            Register
          </NavLink>
        </div>
      )}
    </header>
  );
}
