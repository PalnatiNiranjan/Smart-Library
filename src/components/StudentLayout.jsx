import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LayoutDashboard, BookOpen, Clock, History, User, LogOut, Bell, Moon } from "lucide-react";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/dashboard/browse", label: "Browse Books", icon: BookOpen },
  { to: "/dashboard/my-books", label: "My Books", icon: Clock },
  { to: "/dashboard/history", label: "History", icon: History },
  { to: "/dashboard/profile", label: "Profile", icon: User },
];

export default function StudentLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-screen bg-cream">
      <aside className="w-64 bg-primary text-white flex flex-col">
        <div className="flex items-center gap-2 px-6 py-5">
          <div className="w-8 h-8 bg-white/15 rounded-lg flex items-center justify-center">
            <BookOpen size={18} />
          </div>
          <span className="font-semibold text-lg">Smart Library</span>
        </div>

        <nav className="flex-1 px-3 mt-2 space-y-1">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${
                  isActive
                    ? "bg-white text-primary font-medium"
                    : "text-white/80 hover:bg-white/10"
                }`
              }
            >
              <Icon size={18} />
              {label}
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

      <div className="flex-1 flex flex-col">
        <header className="flex items-center justify-between bg-white px-8 py-4 border-b border-gray-100">
          <div>
            <p className="text-lg font-semibold">Good Morning, {user?.firstName} 👋</p>
            <p className="text-xs text-gray-400">Keep reading, keep growing!</p>
          </div>
          <div className="flex items-center gap-5">
            <Bell size={18} className="text-gray-500" />
            <Moon size={18} className="text-gray-500" />
            <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-sm font-medium">
              {user?.firstName?.[0]}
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