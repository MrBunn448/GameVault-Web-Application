import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import { useAuthContext } from '../context/useAuthContext';
import { useLibraryContext } from '../context/useLibraryContext';
import {
  getAdminStats,
  getAdminUsers,
  publishAnnouncement,
  updateUserRole,
} from '../services/api';

export default function AdminPage() {
  const { user: currentUser } = useAuthContext();
  const { games, showToast } = useLibraryContext();

  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatingUserId, setUpdatingUserId] = useState(null);

  const [announcementTitle, setAnnouncementTitle] = useState('');
  const [announcementMessage, setAnnouncementMessage] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);

  useEffect(() => {
    let ignore = false;

    Promise.all([getAdminStats(), getAdminUsers()])
      .then(([statsData, usersData]) => {
        if (!ignore) {
          setStats(statsData);
          setUsers(usersData || []);
          setError(null);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err.message || 'Failed to load admin dashboard.');
        }
      })
      .finally(() => {
        if (!ignore) {
          setIsLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  const handleRoleChange = (targetUserId, nextRole) => {
    setUpdatingUserId(targetUserId);
    updateUserRole(targetUserId, nextRole)
      .then((updatedUser) => {
        setUsers((prev) =>
          prev.map((u) => (u.id === targetUserId ? updatedUser : u))
        );
        return getAdminStats().then((freshStats) => setStats(freshStats));
      })
      .then(() => {
        showToast('User role updated', 'success');
      })
      .catch((err) => {
        showToast(err.message || 'Failed to update role', 'error');
      })
      .finally(() => {
        setUpdatingUserId(null);
      });
  };

  const handlePublishAnnouncement = (e) => {
    e.preventDefault();
    if (!announcementTitle.trim() || !announcementMessage.trim()) {
      showToast('Announcement title and message are required.', 'error');
      return;
    }

    setIsPublishing(true);
    publishAnnouncement({
      title: announcementTitle.trim(),
      message: announcementMessage.trim(),
    })
      .then(() => {
        setAnnouncementTitle('');
        setAnnouncementMessage('');
        showToast('Live announcement broadcast to all users!', 'success');
        return getAdminStats().then((freshStats) => setStats(freshStats));
      })
      .catch((err) => {
        showToast(err.message || 'Failed to publish announcement', 'error');
      })
      .finally(() => {
        setIsPublishing(false);
      });
  };

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-5 py-8 sm:px-8 lg:px-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1
            data-cy="admin-heading"
            className="text-[28px] font-normal leading-normal text-[#242424]"
          >
            Admin control panel
          </h1>
          <p className="mt-1 text-[14px] text-[#717171]">
            Monitor platform overview metrics, manage user roles, and broadcast live announcements.
          </p>
        </div>

        <Link to="/" className="secondary-button">
          ← Back to Library
        </Link>
      </div>

      {error && (
        <div
          data-cy="admin-error"
          className="rounded-[6px] border border-[#fca5a5] bg-[#fef2f2] p-4 text-[14px] text-[#b91c1c]"
        >
          ⚠️ {error}
        </div>
      )}

      {isLoading ? (
        <div className="flex min-h-[220px] flex-col items-center justify-center gap-3">
          <div className="size-8 animate-spin rounded-full border-2 border-[#242424] border-t-transparent" />
          <p className="text-[14px] text-[#717171]">Loading platform metrics...</p>
        </div>
      ) : (
        <>
          {/* Platform Overview Stats (UC-13) */}
          <section aria-label="Platform statistics" className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-[6px] border border-[#d3d3d3] bg-white p-5 shadow-xs">
              <span className="text-[12px] font-medium text-[#717171]">Total Users</span>
              <p data-cy="admin-stat-users" className="mt-1 text-[26px] font-semibold text-[#242424]">
                {stats?.totalUsers ?? 0}
              </p>
              <span className="text-[12px] text-[#717171]">
                {stats?.totalAdmins ?? 0} admin{(stats?.totalAdmins ?? 0) === 1 ? '' : 's'}
              </span>
            </div>

            <div className="rounded-[6px] border border-[#d3d3d3] bg-white p-5 shadow-xs">
              <span className="text-[12px] font-medium text-[#717171]">Total Platform Games</span>
              <p data-cy="admin-stat-games" className="mt-1 text-[26px] font-semibold text-[#242424]">
                {stats?.totalGames ?? 0}
              </p>
              <span className="text-[12px] text-[#717171]">Across all libraries</span>
            </div>

            <div className="rounded-[6px] border border-[#d3d3d3] bg-white p-5 shadow-xs">
              <span className="text-[12px] font-medium text-[#717171]">Total Playtime</span>
              <p className="mt-1 text-[26px] font-semibold text-[#242424]">
                {((stats?.totalPlaytimeMinutes ?? 0) / 60).toFixed(1)} hrs
              </p>
              <span className="text-[12px] text-[#717171]">Combined logged hours</span>
            </div>

            <div className="rounded-[6px] border border-[#d3d3d3] bg-white p-5 shadow-xs">
              <span className="text-[12px] font-medium text-[#717171]">Announcements Sent</span>
              <p data-cy="admin-stat-announcements" className="mt-1 text-[26px] font-semibold text-[#242424]">
                {stats?.totalAnnouncements ?? 0}
              </p>
              <span className="text-[12px] text-[#717171]">Live STOMP broadcasts</span>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Live Announcement Broadcast Composer (UC-14) */}
            <section className="rounded-[6px] border border-[#d3d3d3] bg-white p-6 shadow-xs">
              <h2 className="text-[17px] font-semibold text-[#242424]">
                📢 Broadcast Live Announcement
              </h2>
              <p className="mt-1 text-[13px] text-[#717171]">
                Pushes immediately over STOMP WebSockets (/topic/announcements) to all connected users.
              </p>

              <form onSubmit={handlePublishAnnouncement} className="mt-4 grid gap-4">
                <label className="form-field">
                  <span>Headline *</span>
                  <input
                    data-cy="announcement-title-input"
                    placeholder="e.g. Steam Sync Maintenance"
                    value={announcementTitle}
                    onChange={(e) => setAnnouncementTitle(e.target.value)}
                    disabled={isPublishing}
                    maxLength={150}
                    required
                  />
                </label>

                <label className="form-field">
                  <span>Message *</span>
                  <textarea
                    data-cy="announcement-message-input"
                    rows={4}
                    placeholder="Write an announcement for all GameVault users..."
                    value={announcementMessage}
                    onChange={(e) => setAnnouncementMessage(e.target.value)}
                    disabled={isPublishing}
                    maxLength={2000}
                    required
                    className="w-full rounded-[4px] border border-[#d3d3d3] bg-white px-3 py-2 text-[14px] text-[#242424] outline-none focus:border-[#717171]"
                  />
                </label>

                <button
                  type="submit"
                  data-cy="announcement-submit-btn"
                  disabled={isPublishing}
                  className="primary-button w-full"
                >
                  {isPublishing ? 'Broadcasting...' : 'Broadcast Announcement'}
                </button>
              </form>
            </section>

            {/* User & Role Management (UC-12) */}
            <section className="rounded-[6px] border border-[#d3d3d3] bg-white p-6 shadow-xs lg:col-span-2">
              <h2 className="text-[17px] font-semibold text-[#242424]">
                Users &amp; Role Management
              </h2>
              <p className="mt-1 text-[13px] text-[#717171]">
                Promote or demote registered accounts between USER and ADMIN.
              </p>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full border-collapse text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-[#e5e5e5] text-[#717171]">
                      <th className="py-2 pr-4 font-medium">User</th>
                      <th className="py-2 pr-4 font-medium">Email</th>
                      <th className="py-2 pr-4 font-medium">Role</th>
                      <th className="py-2 font-medium text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f0f0f0]">
                    {users.map((u) => {
                      const isSelf = u.id === currentUser?.id;
                      return (
                        <tr key={u.id} data-cy={`admin-user-row-${u.id}`}>
                          <td className="py-3 pr-4 font-medium text-[#242424]">
                            {u.username}{' '}
                            {isSelf && (
                              <span className="ml-1 rounded-[3px] bg-[#f0f0f0] px-1.5 py-0.5 text-[10px] text-[#717171]">
                                You
                              </span>
                            )}
                          </td>
                          <td className="py-3 pr-4 text-[#717171]">{u.email}</td>
                          <td className="py-3 pr-4">
                            <span
                              data-cy={`admin-user-role-${u.id}`}
                              className={`inline-block rounded-[4px] px-2 py-0.5 text-[11px] font-semibold ${
                                u.role === 'ADMIN'
                                  ? 'bg-[#242424] text-white'
                                  : 'border border-[#d3d3d3] bg-[#fafafa] text-[#242424]'
                              }`}
                            >
                              {u.role}
                            </span>
                          </td>
                          <td className="py-3 text-right">
                            <select
                              data-cy={`admin-role-select-${u.id}`}
                              value={u.role}
                              disabled={isSelf || updatingUserId === u.id}
                              onChange={(e) => handleRoleChange(u.id, e.target.value)}
                              className="h-8 rounded-[4px] border border-[#d3d3d3] bg-white px-2 text-[12px] text-[#242424] disabled:opacity-50"
                            >
                              <option value="USER">USER</option>
                              <option value="ADMIN">ADMIN</option>
                            </select>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </>
      )}

      <Footer totalCount={games.length} />
    </div>
  );
}
