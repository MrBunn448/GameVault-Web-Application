import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-5 py-16 sm:px-8 lg:px-16">
      <section
        data-cy="not-found-page"
        className="mx-auto flex w-full max-w-[520px] flex-col items-center rounded-[6px] border border-dashed border-[#a0a0a0] bg-white p-10 text-center"
      >
        <span className="text-4xl">🧭</span>
        <h1 className="mt-4 text-[24px] font-semibold text-[#242424]">
          Page not found
        </h1>
        <p className="mt-2 text-[14px] text-[#717171]">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link to="/" data-cy="not-found-home-link" className="primary-button mt-6">
          Back to Library
        </Link>
      </section>
    </div>
  );
}
