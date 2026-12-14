import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthContext } from '../context/useAuthContext';

export default function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin, isCheckingAuth } = useAuthContext();

  if (isCheckingAuth) {
    return (
      <div className="flex min-h-[260px] flex-col items-center justify-center gap-3">
        <div className="size-8 animate-spin rounded-full border-2 border-[#242424] border-t-transparent" />
        <p className="text-[14px] text-[#717171]">Checking permissions...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
}
