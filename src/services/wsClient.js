import { Client } from '@stomp/stompjs';

function resolveBrokerUrl() {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${window.location.host}/ws`;
}

/**
 * Creates a STOMP WebSocket client authenticated with the user's JWT token.
 */
export function createAnnouncementsClient({ token, onAnnouncement, onConnectSync, onStatusChange }) {
  const client = new Client({
    brokerURL: resolveBrokerUrl(),
    connectHeaders: {
      Authorization: `Bearer ${token}`,
    },
    reconnectDelay: 5000,
    heartbeatIncoming: 10000,
    heartbeatOutgoing: 10000,
    onConnect: () => {
      if (onStatusChange) {
        onStatusChange(true);
      }
      client.subscribe('/topic/announcements', (frame) => {
        if (!frame.body) return;
        Promise.resolve()
          .then(() => JSON.parse(frame.body))
          .then((payload) => {
            if (onAnnouncement) {
              onAnnouncement(payload);
            }
          })
          .catch((err) => {
            console.error('Failed to parse WebSocket announcement payload:', err);
          });
      });
      // Re-sync recent announcements after connect/reconnect to close any race window
      if (onConnectSync) {
        onConnectSync();
      }
    },
    onDisconnect: () => {
      if (onStatusChange) {
        onStatusChange(false);
      }
    },
    onWebSocketClose: () => {
      if (onStatusChange) {
        onStatusChange(false);
      }
    },
    onStompError: (frame) => {
      console.error('STOMP error:', frame.headers?.message || frame.body);
    },
  });

  return client;
}
