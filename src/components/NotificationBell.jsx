
import { useEffect, useState } from 'react';
import {
  FaBell,
  FaCheck,
  FaCheckDouble,
  FaTrash,
  FaTimes,
  FaRegBell
} from 'react-icons/fa';

import { getUserNotifications } from '../utils/notifications';

function NotificationBell({ currentUser }) {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);

  function loadNotifications() {
    setNotifications(
      getUserNotifications(currentUser?.email)
    );
  }

  useEffect(() => {
    loadNotifications();

    function handleUpdate() {
      loadNotifications();
    }

    window.addEventListener(
      'kaamNotificationsUpdated',
      handleUpdate
    );

    return () => {
      window.removeEventListener(
        'kaamNotificationsUpdated',
        handleUpdate
      );
    };
  }, [currentUser?.email]);

  const unreadCount = notifications.filter(
    notification => !notification.isRead
  ).length;

  function updateNotifications(updatedNotifications) {
    const allNotifications = JSON.parse(
      localStorage.getItem('kaamNotifications') || '[]'
    );

    const updated = allNotifications.map(notification => {
      const changed = updatedNotifications.find(
        item => item.id === notification.id
      );

      return changed || notification;
    });

    localStorage.setItem(
      'kaamNotifications',
      JSON.stringify(updated)
    );

    loadNotifications();
  }

  function markAsRead(id) {
    const updated = notifications.map(notification =>
      notification.id === id
        ? { ...notification, isRead: true }
        : notification
    );

    updateNotifications(updated);
  }

  function markAllAsRead() {
    const updated = notifications.map(notification => ({
      ...notification,
      isRead: true
    }));

    updateNotifications(updated);
  }

  function deleteNotification(id) {
    const allNotifications = JSON.parse(
      localStorage.getItem('kaamNotifications') || '[]'
    );

    const updated = allNotifications.filter(
      notification => notification.id !== id
    );

    localStorage.setItem(
      'kaamNotifications',
      JSON.stringify(updated)
    );

    loadNotifications();
  }

  function deleteAllNotifications() {
    const allNotifications = JSON.parse(
      localStorage.getItem('kaamNotifications') || '[]'
    );

    const updated = allNotifications.filter(
      notification =>
        notification.recipientEmail !==
        currentUser?.email?.toLowerCase()
    );

    localStorage.setItem(
      'kaamNotifications',
      JSON.stringify(updated)
    );

    loadNotifications();
  }

  const panelStyle = {
    position: 'absolute',
    top: '48px',
    right: 0,
    width: 'min(360px, calc(100vw - 30px))',
    background: '#FFFFFF',
    border: '1px solid #E2E8F0',
    borderRadius: '12px',
    boxShadow: '0 8px 25px rgba(19, 47, 63, 0.15)',
    zIndex: 1000,
    overflow: 'hidden'
  };

  return (
    <div style={{ position: 'relative' }}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Notifications"
        style={{
          position: 'relative',
          border: 'none',
          background: '#E8F5EE',
          color: '#132F3F',
          borderRadius: '50%',
          width: '42px',
          height: '42px',
          cursor: 'pointer',
          fontSize: '17px'
        }}
      >
        <FaBell />

        {unreadCount > 0 && (
          <span
            style={{
              position: 'absolute',
              top: '-5px',
              right: '-5px',
              background: '#E53935',
              color: '#FFFFFF',
              borderRadius: '50%',
              minWidth: '19px',
              height: '19px',
              fontSize: '11px',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              padding: '2px'
            }}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div style={panelStyle}>
          <div
            style={{
              padding: '15px',
              borderBottom: '1px solid #E2E8F0',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <div>
              <h6 style={{ margin: 0, fontWeight: '700' }}>
                Notifications
              </h6>

              <small style={{ color: '#64748B' }}>
                {unreadCount} unread
              </small>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              aria-label="Close notifications"
              style={{
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                color: '#64748B'
              }}
            >
              <FaTimes />
            </button>
          </div>

          {notifications.length > 0 && (
            <div
              style={{
                padding: '10px 15px',
                display: 'flex',
                justifyContent: 'space-between',
                borderBottom: '1px solid #E2E8F0'
              }}
            >
              <button
                onClick={markAllAsRead}
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: '#0F9D6A',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: '600'
                }}
              >
                <FaCheckDouble /> Mark all as read
              </button>

              <button
                onClick={deleteAllNotifications}
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: '#DC2626',
                  cursor: 'pointer',
                  fontSize: '12px'
                }}
              >
                <FaTrash /> Clear all
              </button>
            </div>
          )}

          <div style={{ maxHeight: '350px', overflowY: 'auto' }}>
            {notifications.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '35px 15px',
                  color: '#64748B'
                }}
              >
                <FaRegBell size={28} />

                <p style={{ margin: '12px 0 0', fontWeight: '600' }}>
                  No notifications yet
                </p>

                <small>
                  Your updates will appear here.
                </small>
              </div>
            ) : (
              notifications.map(notification => (
                <div
                  key={notification.id}
                  style={{
                    padding: '13px 15px',
                    borderBottom: '1px solid #F1F5F9',
                    background: notification.isRead
                      ? '#FFFFFF'
                      : '#E8F5EE'
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: '10px'
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <p
                        style={{
                          margin: '0 0 5px',
                          fontWeight: '700',
                          fontSize: '13px',
                          color: '#132F3F'
                        }}
                      >
                        {notification.title}
                      </p>

                      <p
                        style={{
                          margin: '0 0 7px',
                          fontSize: '12px',
                          color: '#64748B'
                        }}
                      >
                        {notification.message}
                      </p>

                      <small style={{ color: '#94A3B8' }}>
                        {new Date(
                          notification.createdAt
                        ).toLocaleString()}
                      </small>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '9px'
                      }}
                    >
                      {!notification.isRead && (
                        <button
                          onClick={() => markAsRead(notification.id)}
                          title="Mark as read"
                          style={{
                            border: 'none',
                            background: 'transparent',
                            color: '#0F9D6A',
                            cursor: 'pointer'
                          }}
                        >
                          <FaCheck />
                        </button>
                      )}

                      <button
                        onClick={() =>
                          deleteNotification(notification.id)
                        }
                        title="Delete notification"
                        style={{
                          border: 'none',
                          background: 'transparent',
                          color: '#DC2626',
                          cursor: 'pointer'
                        }}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
