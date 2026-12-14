import React, { useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import AddGameModal from './components/AddGameModal';
import ClearConfirmModal from './components/ClearConfirmModal';
import Toast from './components/Toast';
import AnnouncementBanner from './components/AnnouncementBanner';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import { AuthProvider } from './context/AuthProvider';
import { useAuthContext } from './context/useAuthContext';
import { LibraryProvider } from './context/LibraryProvider';
import { useLibraryContext } from './context/useLibraryContext';
import { useAnnouncements } from './hooks/useAnnouncements';
import LibraryPage from './pages/LibraryPage';
import AddGamePage from './pages/AddGamePage';
import GameDetailPage from './pages/GameDetailPage';
import StatsPage from './pages/StatsPage';
import AdminPage from './pages/AdminPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import NotFoundPage from './pages/NotFoundPage';

function AppShell() {
  const { token, user, isAuthenticated, isAdmin, logout } = useAuthContext();
  const {
    games,
    isRefreshing,
    isConnected,
    toast,
    clearToast,
    loadLibrary,
    addGame,
    importSteam,
    clearGames,
  } = useLibraryContext();
  const {
    announcements,
    latestLiveAnnouncement,
    isWsConnected,
    dismissLiveAnnouncement,
  } = useAnnouncements(token, isAuthenticated);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);

  return (
    <main className="min-h-screen bg-[#f7f7f7] text-[#242424]">
      <Navbar
        user={user}
        isAuthenticated={isAuthenticated}
        isAdmin={isAdmin}
        onLogout={logout}
        onOpenAddModal={() => setIsAddModalOpen(true)}
        isConnected={isConnected}
        onRefresh={() => loadLibrary(true)}
        isRefreshing={isRefreshing}
        gamesCount={games.length}
        onOpenClearModal={() => setIsClearModalOpen(true)}
      />

      {isAuthenticated && (
        <AnnouncementBanner
          announcements={announcements}
          latestLiveAnnouncement={latestLiveAnnouncement}
          isWsConnected={isWsConnected}
          onDismissLive={dismissLiveAnnouncement}
        />
      )}

      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <LibraryPage onOpenAddModal={() => setIsAddModalOpen(true)} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/add"
          element={
            <ProtectedRoute>
              <AddGamePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/games/:id"
          element={
            <ProtectedRoute>
              <GameDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/stats"
          element={
            <ProtectedRoute>
              <StatsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminPage />
            </AdminRoute>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>

      {isAuthenticated && (
        <>
          <AddGameModal
            isOpen={isAddModalOpen}
            onClose={() => setIsAddModalOpen(false)}
            onSave={addGame}
            onImportSteam={importSteam}
          />

          <ClearConfirmModal
            isOpen={isClearModalOpen}
            onClose={() => setIsClearModalOpen(false)}
            onConfirm={clearGames}
            gameCount={games.length}
          />
        </>
      )}

      <Toast toast={toast} onClose={clearToast} />
    </main>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <LibraryProvider>
        <AppShell />
      </LibraryProvider>
    </AuthProvider>
  );
}
