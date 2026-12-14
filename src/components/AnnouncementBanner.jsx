import React, { useState } from 'react';

export default function AnnouncementBanner({
  announcements,
  latestLiveAnnouncement,
  isWsConnected,
  onDismissLive,
}) {
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  if (!latestLiveAnnouncement && announcements.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="System announcements"
      className="mx-auto flex w-full max-w-[1440px] flex-col gap-2 px-5 pt-4 sm:px-8 lg:px-16"
    >
      {latestLiveAnnouncement && (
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
                <strong className="text-[14px] font-semibold">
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
      )}

      {announcements.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-[#d3d3d3] bg-white px-4 py-2 text-[12px] text-[#717171]">
          <div className="flex items-center gap-2">
            <span
              className={`inline-block size-2 rounded-full ${
                isWsConnected ? 'bg-emerald-500' : 'bg-[#a0a0a0]'
              }`}
              title={isWsConnected ? 'WebSocket live feed connected' : 'WebSocket reconnecting'}
            />
            <span className="font-medium text-[#242424]">
              Latest announcement:
            </span>
            <span data-cy="latest-announcement-title" className="truncate">
              {announcements[0].title} — {announcements[0].message}
            </span>
          </div>

          <button
            type="button"
            data-cy="toggle-announcements-history"
            onClick={() => setIsHistoryOpen((prev) => !prev)}
            className="shrink-0 font-medium text-[#242424] hover:underline"
          >
            {isHistoryOpen ? 'Hide history' : `View all (${announcements.length})`}
          </button>
        </div>
      )}

      {isHistoryOpen && announcements.length > 0 && (
        <div
          data-cy="announcements-history-panel"
          className="rounded-[6px] border border-[#d3d3d3] bg-white p-4 shadow-xs"
        >
          <h2 className="text-[13px] font-semibold text-[#242424]">
            System Announcements History
          </h2>
          <ul className="mt-2 divide-y divide-[#f0f0f0]">
            {announcements.slice(0, 5).map((item) => (
              <li key={item.id} className="py-2 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold text-[#242424]">
                    {item.title}
                  </span>
                  <span className="text-[11px] text-[#717171]">
                    {item.authorUsername}
                  </span>
                </div>
                <p className="mt-0.5 text-[12px] text-[#717171]">{item.message}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
