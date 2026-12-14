import React from 'react';
import { useLibrary } from '../hooks/useLibrary';
import { LibraryContext } from './useLibraryContext';
import { useAuthContext } from './useAuthContext';

export function LibraryProvider({ children }) {
  const { user } = useAuthContext();
  const library = useLibrary(user?.id);

  return (
    <LibraryContext.Provider value={library}>
      {children}
    </LibraryContext.Provider>
  );
}
