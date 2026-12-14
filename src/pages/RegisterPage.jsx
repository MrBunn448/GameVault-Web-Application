import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthContext } from '../context/useAuthContext';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuthContext();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    register({
      username: username.trim(),
      email: email.trim(),
      password,
    })
      .then(() => {
        navigate('/', { replace: true });
      })
      .catch((err) => {
        setError(err.message || 'Registration failed.');
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  return (
    <div className="mx-auto flex w-full max-w-[460px] flex-col gap-6 px-5 py-12">
      <section className="rounded-[6px] border border-[#d3d3d3] bg-white p-6 shadow-xs sm:p-8">
        <h1
          data-cy="register-heading"
          className="text-[24px] font-semibold text-[#242424]"
        >
          Create a GameVault account
        </h1>
        <p className="mt-1 text-[14px] text-[#717171]">
          Your library is private to your account.
        </p>

        {error && (
          <div
            data-cy="register-error"
            className="mt-4 rounded-[4px] border border-[#fca5a5] bg-[#fef2f2] px-3 py-2 text-[13px] text-[#b91c1c]"
          >
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 grid gap-4">
          <label className="form-field">
            <span>Username</span>
            <input
              autoFocus
              data-cy="register-username-input"
              placeholder="e.g. gio_player"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={isSubmitting}
              minLength={3}
              required
            />
          </label>

          <label className="form-field">
            <span>Email</span>
            <input
              type="email"
              data-cy="register-email-input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isSubmitting}
              required
            />
          </label>

          <label className="form-field">
            <span>Password (min. 8 characters)</span>
            <input
              type="password"
              data-cy="register-password-input"
              placeholder="At least 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isSubmitting}
              minLength={8}
              required
            />
          </label>

          <button
            type="submit"
            data-cy="register-submit-btn"
            className="primary-button mt-2 w-full"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-5 text-center text-[13px] text-[#717171]">
          Already registered?{' '}
          <Link
            to="/login"
            data-cy="go-to-login-link"
            className="font-medium text-[#242424] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </section>
    </div>
  );
}
