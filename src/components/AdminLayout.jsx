import { NavLink, Outlet } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import axiosClient from "../api/axiosClient";
import NotificationBell from "./NotificationBell";
import {
  LayoutDashboard, BookOpen, FolderOpen, Users, UserRound,
  ArrowLeftRight, RotateCcw, FileBarChart, DollarSign, LogOut, Moon, Inbox,
} from "lucide-react";

const navItems = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/books", label: "Books", icon: BookOpen },
  { to: "/admin/categories", label: "Categories", icon: FolderOpen },
  { to: "/admin/authors", label: "Authors", icon: UserRound },
  { to: "/admin/students", label: "Students", icon: Users },
  { to: "/admin/borrow-requests", label: "Borrow Requests", icon: Inbox, badge: true },
  { to: "/admin/issue-books", label: "Issue Books", icon: ArrowLeftRight },
  { to: "/admin/return-books", label: "Return Books", icon: RotateCcw },
  { to: "/admin/fines", label: "Fines", icon: DollarSign },
  { to: "/admin/reports", label: "Reports", icon: FileBarChart },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const [pendingCount, setPendingCount] = useState(0);

  const fetchPendingCount = () => {
    axiosClient
      .get("/borrow-requests/pending-count")
      .then((res) => setPendingCount(res.data.count))
      .catch(() => {});
  };

  useEffect(() => {
    fetchPendingCount();
    const interval = setInterval(fetchPendingCount, 15000); // refresh every 15s
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex min-h-screen bg-cream">
      {/* Sidebar */}
      <aside className="w-64 bg-primary text-white flex flex-col">
        <div className="flex items-center gap-2 px-6 py-5">
          <div className="w-8 h-8 bg-white/15 rounded-lg flex items-center justify-center">
            <BookOpen size={18} />
          </div>
          <span className="font-semibold text-lg">Smart Library</span>
        </div>

        <nav className="flex-1 px-3 mt-2 space-y-1">
          {navItems.map(({ to, label, icon: Icon, badge }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition ${
                  isActive
                    ? "bg-white text-primary font-medium"
                    : "text-white/80 hover:bg-white/10"
                }`
              }
            >
              <span className="flex items-center gap-3">
                <Icon size={18} />
                {label}
              </span>
              {badge && pendingCount > 0 && (
                <span className="bg-accent-red text-white text-[10px] font-semibold min-w-[18px] h-[18px] rounded-full flex items-center justify-center px-1">
                  {pendingCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <button
          onClick={logout}
          className="flex items-center gap-3 px-6 py-4 text-sm text-white/80 hover:text-white border-t border-white/10"
        >
          <LogOut size={18} />
          Logout
        </button>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        <header className="flex items-center justify-between bg-white px-8 py-4 border-b border-gray-100">
          <div>
            <p className="text-xs text-gray-400">Home / Dashboard</p>
            <h1 className="text-lg font-semibold">Dashboard Overview</h1>
          </div>
          <div className="flex items-center gap-5">
            {/* Real notification bell — polls, shows unread badge, and lets the
                admin Approve/Reject a borrow request straight from the dropdown.
                onActionComplete refreshes this layout's own sidebar badge too. */}
            <NotificationBell scope="admin" onActionComplete={fetchPendingCount} />
            <Moon size={18} className="text-gray-500" />
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-sm font-medium">
                {user?.firstName?.[0]}
              </div>
              <div className="text-sm leading-tight">
                <p className="font-medium">{user?.firstName} {user?.lastName}</p>
                <p className="text-gray-400 text-xs">Administrator</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}