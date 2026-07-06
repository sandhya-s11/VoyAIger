import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { FaBell, FaTimes, FaCheckDouble } from 'react-icons/fa';

const TYPE_ICONS = {
  booking_confirmation: '🎉',
  price_drop: '📉',
  trip_reminder: '🗓️',
  general: '📢',
};

export default function NotificationBell() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!user) return;
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    const handleClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await api.get(`/notifications/user/${user.id}`);
      setNotifications(res.data);
    } catch {}
  };

  const markAllRead = async () => {
    try {
      await api.patch(`/notifications/read-all/${user.id}`);
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch {}
  };

  const markRead = async (id) => {
    try {
      await api.patch(`/notifications/read/${id}`);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n));
    } catch {}
  };

  const handleClick = (notif) => {
    markRead(notif._id);
    if (notif.link) navigate(notif.link);
    setOpen(false);
  };

  const unread = notifications.filter(n => !n.read).length;

  if (!user) return null;

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)}
        className="relative p-2 rounded-xl glass hover:bg-white/15 transition-all text-slate-300 hover:text-white">
        <FaBell className="text-lg" />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-white text-xs font-bold flex items-center justify-center animate-pulse">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 glass-strong rounded-2xl overflow-hidden shadow-2xl animate-fade-in-up z-50">
          <div className="flex justify-between items-center px-4 py-3 border-b border-white/10">
            <h3 className="font-bold text-white text-sm">Notifications</h3>
            <div className="flex items-center gap-2">
              {unread > 0 && (
                <button onClick={markAllRead} className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1">
                  <FaCheckDouble /> Mark all read
                </button>
              )}
              <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-white"><FaTimes /></button>
            </div>
          </div>

          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="py-10 text-center text-slate-400 text-sm">
                <FaBell className="text-3xl mx-auto mb-2 opacity-30" />
                No notifications yet
              </div>
            ) : notifications.map(notif => (
              <button key={notif._id} onClick={() => handleClick(notif)}
                className={`w-full text-left px-4 py-3 border-b border-white/5 hover:bg-white/5 transition-all flex gap-3 ${!notif.read ? 'bg-blue-500/5' : ''}`}>
                <span className="text-xl shrink-0 mt-0.5">{TYPE_ICONS[notif.type] || '📢'}</span>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-semibold truncate ${!notif.read ? 'text-white' : 'text-slate-300'}`}>{notif.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">{notif.message}</p>
                  <p className="text-xs text-slate-600 mt-1">{new Date(notif.createdAt).toLocaleDateString()}</p>
                </div>
                {!notif.read && <div className="w-2 h-2 rounded-full bg-blue-400 shrink-0 mt-2" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
