import { useState, useEffect, useCallback } from 'react';
import { createAnnouncementsClient } from '../services/wsClient';

/**
 * Subscribes to live STOMP WebSocket system announcements (/topic/announcements)
 * and renders at most one active announcement banner at a time.
 */
export function useAnnouncements(token, isAuthenticated) {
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

    const client = createAnnouncementsClient({
      token,
      onStatusChange: (connected) => {
        if (isActive) {
          setIsWsConnected(connected);
        }
      },
      onAnnouncement: (incoming) => {
        if (!isActive || !incoming) return;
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
    latestLiveAnnouncement: activeSession ? latestLiveAnnouncement : null,
    isWsConnected: activeSession ? isWsConnected : false,
    dismissLiveAnnouncement,
  };
}
