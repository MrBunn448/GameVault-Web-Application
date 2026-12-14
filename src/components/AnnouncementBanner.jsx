import React from 'react';

export default function AnnouncementBanner({ latestLiveAnnouncement, onDismissLive }) {
  if (!latestLiveAnnouncement) {
    return null;
  }

  return (
    <section
      aria-label="Live system announcement"
      className="mx-auto flex w-full max-w-[1440px] flex-col px-5 pt-4 sm:px-8 lg:px-16"
    >
      <div
        data-cy="live-announcement-banner"
        role="status"
        className="flex items-start justify-between gap-4 rounded-[6px] border border-[#242424] bg-[#242424] px-4 py-3 text-white shadow-sm"
      >
        <div className="flex items-start gap-3">
          <span className="mt-0.5 text-[16px]">📢</span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-[3px] bg-emerald-500 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                Live
              </span>
              <strong data-cy="live-announcement-title" className="text-[14px] font-semibold">
                {latestLiveAnnouncement.title}
              </strong>
              <span className="text-[12px] text-white/70">
                by {latestLiveAnnouncement.authorUsername}
              </span>
            </div>
            <p className="mt-1 text-[13px] text-white/90">
              {latestLiveAnnouncement.message}
            </p>
          </div>
        </div>

        <button
          type="button"
          data-cy="dismiss-announcement-btn"
          onClick={onDismissLive}
          className="text-[14px] text-white/70 hover:text-white"
          aria-label="Dismiss live announcement"
        >
          ✕
        </button>
      </div>
    </section>
  );
}
