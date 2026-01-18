import React from 'react';
import { useNotification } from '../context/NotificationContext';
import '../styles/NotificationContainer.css';

export default function NotificationContainer() {
  const { notifications, removeNotification } = useNotification();

  return (
    <div className="notification-container">
      {notifications.map(notif => (
        <div key={notif.id} className={`notification notification-${notif.type}`}>
          <div className="notification-content">
            <span>{notif.message}</span>
          </div>
          <button 
            className="notification-close"
            onClick={() => removeNotification(notif.id)}
            aria-label="Cerrar notificación"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
