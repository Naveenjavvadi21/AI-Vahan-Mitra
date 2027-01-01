import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([
    {
      id: 'NOTIF-01',
      title: 'Critical Road Hazard Alert',
      message: '3.42G impact registered by Bus DL-01-EA-4821 on Ring Road Lajpat Nagar. Risk Score: 94.',
      type: 'Critical',
      time: '12 mins ago',
      is_read: false
    },
    {
      id: 'NOTIF-02',
      title: 'New Citizen Grievance Received',
      message: 'Citizen Rahul Verma reported severe pothole near Metro Pillar 124 (CIT-2026-8941).',
      type: 'Info',
      time: '45 mins ago',
      is_read: false
    },
    {
      id: 'NOTIF-03',
      title: 'Work Order WO-2026-081 In Progress',
      message: 'Rapid Response Patch Team Alpha dispatched to Ring Road Flyover Pier 14.',
      type: 'Success',
      time: '2 hours ago',
      is_read: true
    }
  ]);

  const [toast, setToast] = useState(null);

  useEffect(() => {
    const fetchNotifs = async () => {
      const data = await api.getNotifications();
      if (data && data.notifications && data.notifications.length > 0) {
        setNotifications(data.notifications);
      }
    };
    fetchNotifs();
  }, []);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const markAllRead = async () => {
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    await api.markNotificationsRead();
  };

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4500);
  };

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, markAllRead, showToast, toast }}>
      {children}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-lg shadow-xl bg-slate-900 text-white border border-slate-700 animate-bounce">
          <span className={`w-3 h-3 rounded-full ${toast.type === 'critical' ? 'bg-red-500' : toast.type === 'success' ? 'bg-emerald-500' : 'bg-blue-500'}`} />
          <span className="text-sm font-medium">{toast.message}</span>
        </div>
      )}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);
