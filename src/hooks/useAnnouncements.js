import { useState, useEffect, useCallback } from 'react';
import { getRecentAnnouncements } from '../services/api';
import { createAnnouncementsClient } from '../services/wsClient';

function mergeAnnouncements(existing, incomingList) {
  const byId = new Map();
  [...incomingList, ...existing].forEach((item) => {
    if (item && item.id != null) {
      byId.set(item.id, item);
    }
  });
  return Array.from(byId.values()).sort((a, b) => (b.id || 0) - (a.id || 0));
}

/**
 * Manages live system announcements over STOMP WebSockets + REST fallback.
 * Prevents race conditions via active-mount guards, ID deduplication, and post-connect REST re-sync.
 */
export function useAnnouncements(token, isAuthenticated) {
  const [announcements, setAnnouncements] = useState([]);
  const [latestLiveAnnouncement, setLatestLiveAnnouncement] = useState(null);
  const [isWsConnected, setIsWsConnected] = useState(false);

  const dismissLiveAnnouncement = useCallback(() => {
    setLatestLiveAnnouncement(null);
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      return undefined;
    }

    let isActive = true;

    const syncFromRest = () => {
      getRecentAnnouncements()
        .then((items) => {
          if (isActive && Array.isArray(items)) {
            setAnnouncements((prev) => mergeAnnouncements(prev, items));
          }
        })
        .catch(() => {});
    };

    syncFromRest();

    const client = createAnnouncementsClient({
      token,
      onConnectSync: syncFromRest,
      onStatusChange: (connected) => {
        if (isActive) {
          setIsWsConnected(connected);
        }
      },
      onAnnouncement: (incoming) => {
        if (!isActive || !incoming) return;
        setAnnouncements((prev) => mergeAnnouncements(prev, [incoming]));
        setLatestLiveAnnouncement(incoming);
      },
    });

    client.activate();

    return () => {
      isActive = false;
      client.deactivate();
    };
  }, [token, isAuthenticated]);

  const activeSession = Boolean(isAuthenticated && token);

  return {
    announcements: activeSession ? announcements : [],
    latestLiveAnnouncement: activeSession ? latestLiveAnnouncement : null,
    isWsConnected: activeSession ? isWsConnected : false,
    dismissLiveAnnouncement,
  };
}
