// src/services/socket.js

let socket = null;
const listeners = new Map();

export function connectSocket(url = import.meta.env.WS_URL || 'ws://localhost:8080') {
  if (socket && socket.readyState === WebSocket.OPEN) {
    return socket;
  }

  socket = new WebSocket(url);

  socket.onopen = () => {
    console.log('WebSocket connected');
  };

  socket.onclose = () => {
    console.log('WebSocket disconnected');
    socket = null;
  };

  socket.onerror = (error) => {
    console.error('WebSocket error:', error);
  };

  socket.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      const { type, payload } = data;

      if (listeners.has(type)) {
        listeners.get(type).forEach(callback => callback(payload));
      }
    } catch (e) {
      console.error('Failed to parse WebSocket message:', e);
    }
  };

  return socket;
}

export function subscribeBuildLog(buildId, onLog, onFinished) {
  const sock = connectSocket();

  const messageHandler = (data) => {
    if (data.buildId === buildId) {
      onLog(data);
      if (data.isFinished) {
        onFinished?.();
        unsubscribeBuildLog(buildId);
      }
    }
  };

  addListener('build.log', messageHandler);

  sendMessage('build.subscribe', { buildId });

  return () => {
    unsubscribeBuildLog(buildId);
    removeListener('build.log', messageHandler);
  };
}

export function unsubscribeBuildLog(buildId) {
  sendMessage('build.unsubscribe', { buildId });
}

export function addListener(event, callback) {
  if (!listeners.has(event)) {
    listeners.set(event, []);
  }
  listeners.get(event).push(callback);
}

export function removeListener(event, callback) {
  if (listeners.has(event)) {
    const callbacks = listeners.get(event);
    const index = callbacks.indexOf(callback);
    if (index > -1) {
      callbacks.splice(index, 1);
    }
  }
}

function sendMessage(type, payload) {
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({ type, payload }));
  }
}

export function disconnectSocket() {
  if (socket) {
    socket.close();
    socket = null;
    listeners.clear();
  }
}
