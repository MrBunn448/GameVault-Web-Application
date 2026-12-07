import React from 'react';

export default function Footer({ totalCount, visibleCount }) {
  const summary =
    visibleCount != null
      ? `Showing ${visibleCount === totalCount ? 'all ' : ''}${visibleCount} ${
          visibleCount === 1 ? 'game' : 'games'
        }`
      : `${totalCount} ${totalCount === 1 ? 'game' : 'games'} in your library`;

  return (
    <footer className="mt-4 flex flex-col justify-between gap-2 border-t border-[#d3d3d3] pt-6 text-[12px] text-[#717171] sm:flex-row">
      <span data-cy="footer-count">{summary}</span>
      <span>GameVault &bull; Semester 3 Full-Stack &bull; Fontys ICT</span>
    </footer>
  );
}
