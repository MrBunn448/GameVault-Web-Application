import { createContext, useContext } from 'react';

export const LibraryContext = createContext(null);

export function useLibraryContext() {
  const context = useContext(LibraryContext);
  if (!context) {
    throw new Error('useLibraryContext must be used within a LibraryProvider');
  }
  return context;
}
