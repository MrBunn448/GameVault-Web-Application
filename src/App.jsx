import React, { useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import AddGameModal from './components/AddGameModal';
import ClearConfirmModal from './components/ClearConfirmModal';
import Toast from './components/Toast';
import { LibraryProvider } from './context/LibraryProvider';
import { useLibraryContext } from './context/useLibraryContext';
import LibraryPage from './pages/LibraryPage';
import AddGamePage from './pages/AddGamePage';
import GameDetailPage from './pages/GameDetailPage';
import StatsPage from './pages/StatsPage';
import NotFoundPage from './pages/NotFoundPage';

function AppShell() {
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

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);

  return (
    <main className="min-h-screen bg-[#f7f7f7] text-[#242424]">
      <Navbar
        onOpenAddModal={() => setIsAddModalOpen(true)}
        isConnected={isConnected}
        onRefresh={() => loadLibrary(true)}
        isRefreshing={isRefreshing}
        gamesCount={games.length}
        onOpenClearModal={() => setIsClearModalOpen(true)}
      />

      <Routes>
        <Route
          path="/"
          element={<LibraryPage onOpenAddModal={() => setIsAddModalOpen(true)} />}
        />
        <Route path="/add" element={<AddGamePage />} />
        <Route path="/games/:id" element={<GameDetailPage />} />
        <Route path="/stats" element={<StatsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>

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

      <Toast toast={toast} onClose={clearToast} />
    </main>
  );
}

export default function App() {
  return (
    <LibraryProvider>
      <AppShell />
    </LibraryProvider>
  );
}
