import React from 'react';
import { useLibrary } from '../hooks/useLibrary';
import { LibraryContext } from './useLibraryContext';

export function LibraryProvider({ children }) {
  const library = useLibrary();

  return (
    <LibraryContext.Provider value={library}>
      {children}
    </LibraryContext.Provider>
  );
}
