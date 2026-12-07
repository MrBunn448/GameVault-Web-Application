import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AddGameForm from '../components/AddGameForm';
import Footer from '../components/Footer';
import { useLibraryContext } from '../context/useLibraryContext';

export default function AddGamePage() {
  const navigate = useNavigate();
  const { games, addGame, importSteam } = useLibraryContext();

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

      <section className="mx-auto w-full max-w-[560px] rounded-[6px] border border-[#d3d3d3] bg-white p-6 shadow-xs sm:p-8">
        <h1
          data-cy="add-page-heading"
          className="text-[24px] font-semibold text-[#242424]"
        >
          Add a game
        </h1>
        <p className="mt-1 text-[14px] text-[#717171]">
          Add a title manually or sync your owned games directly from Steam.
        </p>

        <AddGameForm
          onSave={addGame}
          onImportSteam={importSteam}
          onSuccess={() => navigate('/')}
          onCancel={() => navigate('/')}
          cancelLabel="Back to Library"
        />
      </section>

      <Footer totalCount={games.length} />
    </div>
  );
}
