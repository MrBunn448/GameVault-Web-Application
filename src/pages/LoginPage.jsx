import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthContext } from '../context/useAuthContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuthContext();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Username/email and password are required.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    login({ username: username.trim(), password })
      .then(() => {
        navigate('/', { replace: true });
      })
      .catch((err) => {
        setError(err.message || 'Invalid credentials.');
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  return (
    <div className="mx-auto flex w-full max-w-[460px] flex-col gap-6 px-5 py-12">
      <section className="rounded-[6px] border border-[#d3d3d3] bg-white p-6 shadow-xs sm:p-8">
        <h1
          data-cy="login-heading"
          className="text-[24px] font-semibold text-[#242424]"
        >
          Sign in to GameVault
        </h1>
        <p className="mt-1 text-[14px] text-[#717171]">
          Access your personal game library, ratings, and live announcements.
        </p>

        {error && (
          <div
            data-cy="login-error"
            className="mt-4 rounded-[4px] border border-[#fca5a5] bg-[#fef2f2] px-3 py-2 text-[13px] text-[#b91c1c]"
          >
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 grid gap-4">
          <label className="form-field">
            <span>Username or Email</span>
            <input
              autoFocus
              data-cy="login-username-input"
              placeholder="e.g. gamer1 or gamer1@example.com"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={isSubmitting}
              required
            />
          </label>

          <label className="form-field">
            <span>Password</span>
            <input
              type="password"
              data-cy="login-password-input"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isSubmitting}
              required
            />
          </label>

          <button
            type="submit"
            data-cy="login-submit-btn"
            className="primary-button mt-2 w-full"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-5 text-center text-[13px] text-[#717171]">
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            data-cy="go-to-register-link"
            className="font-medium text-[#242424] hover:underline"
          >
            Create one
          </Link>
        </p>
      </section>
    </div>
  );
}
