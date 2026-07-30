import { useEffect, useRef, useState } from "react";
import { Bell, Check, X } from "lucide-react";
import axiosClient from "../api/axiosClient";

const POLL_MS = 12000;

function timeAgo(dateString) {
  const seconds = Math.floor((Date.now() - new Date(dateString).getTime()) / 1000);
  if (seconds < 10) return "Just now";
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function NotificationBell({ scope = "student", onActionComplete }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [actingId, setActingId] = useState(null);
  const containerRef = useRef(null);

  const listUrl = scope === "admin" ? "/notifications/admin" : "/notifications/my";
  const countUrl =
    scope === "admin" ? "/notifications/admin/unread-count" : "/notifications/my/unread-count";

  const fetchUnreadCount = () => {
    axiosClient
      .get(countUrl)
      .then((res) => setUnreadCount(res.data.count))
      .catch(() => {});
  };

  const fetchList = () => {
    axiosClient
      .get(listUrl)
      .then((res) => setItems(res.data))
      .catch(() => {});
  };

  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, POLL_MS);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scope]);

  useEffect(() => {
    if (open) fetchList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    const handleClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const markRead = (id) => {
    axiosClient.put(`/notifications/${id}/read`).catch(() => {});
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    setUnreadCount((c) => Math.max(0, c - 1));
  };

  const handleDecision = async (notification, decision) => {
    if (!notification.referenceId) return;
    setActingId(notification.id);
    try {
      await axiosClient.put(`/borrow-requests/${notification.referenceId}/${decision}`);
      markRead(notification.id);
      setItems((prev) => prev.filter((n) => n.id !== notification.id));
      onActionComplete?.();
    } catch (err) {
      alert(err?.message || `Failed to ${decision} request`);
    } finally {
      setActingId(null);
    }
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative text-gray-500 hover:text-primary transition-colors duration-200"
        aria-label="Notifications"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 bg-accent-red text-white text-[10px] font-semibold min-w-[16px] h-[16px] rounded-full flex items-center justify-center px-1">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto bg-white rounded-xl shadow-xl border border-gray-100 z-50">
          <div className="px-4 py-3 border-b border-gray-100">
            <p className="text-sm font-semibold">Notifications</p>
          </div>

          {items.length === 0 ? (
            <p className="text-sm text-gray-400 px-4 py-6 text-center">No notifications yet.</p>
          ) : (
            <ul className="divide-y divide-gray-50">
              {items.map((n) => (
                <li
                  key={n.id}
                  onClick={() => !n.isRead && markRead(n.id)}
                  className={`px-4 py-3 cursor-pointer transition-colors ${
                    n.isRead ? "bg-white" : "bg-primary/5 hover:bg-primary/10"
                  }`}
                >
                  <p className="text-sm font-medium leading-snug">{n.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5 leading-snug">{n.message}</p>
                  <p className="text-[11px] text-gray-400 mt-1">{timeAgo(n.createdAt)}</p>

                  {scope === "admin" && n.type === "BORROW_REQUEST" && n.referenceId && (
                    <div className="flex gap-2 mt-2" onClick={(e) => e.stopPropagation()}>
                      <button
                        disabled={actingId === n.id}
                        onClick={() => handleDecision(n, "approve")}
                        className="flex items-center gap-1 text-xs font-medium bg-primary hover:bg-primary-dark text-white px-2.5 py-1 rounded-md disabled:opacity-50"
                      >
                        <Check size={12} /> Approve
                      </button>
                      <button
                        disabled={actingId === n.id}
                        onClick={() => handleDecision(n, "reject")}
                        className="flex items-center gap-1 text-xs font-medium bg-gray-100 hover:bg-gray-200 text-gray-600 px-2.5 py-1 rounded-md disabled:opacity-50"
                      >
                        <X size={12} /> Reject
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}