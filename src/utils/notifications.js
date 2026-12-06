
const STORAGE_KEY = 'kaamNotifications';

function readNotifications() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

export function getUserNotifications(email) {
  return readNotifications()
    .filter(
      notification =>
        notification.recipientEmail?.toLowerCase() ===
        email?.toLowerCase()
    )
    .sort(
      (a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt)
    );
}

export function addNotification({
  recipientEmail,
  title,
  message,
  type = 'general'
}) {
  if (!recipientEmail || !title || !message) return;

  const notifications = readNotifications();

  const newNotification = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    recipientEmail: recipientEmail.toLowerCase(),
    title,
    message,
    type,
    isRead: false,
    createdAt: new Date().toISOString()
  };

  notifications.push(newNotification);

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(notifications)
  );

  window.dispatchEvent(new Event('kaamNotificationsUpdated'));
}
