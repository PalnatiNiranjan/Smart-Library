import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  LayoutDashboard,
  BookOpen,
  Clock,
  History,
  User,
  Settings,
  LogOut,
  Bell,
  Moon,
  Menu,
  X,
} from "lucide-react";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/dashboard/browse", label: "Browse Books", icon: BookOpen },
  { to: "/dashboard/my-books", label: "My Books", icon: Clock },
  { to: "/dashboard/history", label: "History", icon: History },
  { to: "/dashboard/profile", label: "Profile", icon: User },
  { to: "/dashboard/settings", label: "Settings", icon: Settings },
];

// Shared sidebar content — rendered once, reused for both the permanent
// desktop rail and the slide-in mobile drawer, so the two never drift
// out of sync with each other.
function SidebarContent({ onNavigate }) {
  const { user, logout } = useAuth();

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2.5 px-6 py-5 shrink-0">
        <div className="w-8 h-8 bg-white/15 rounded-lg flex items-center justify-center">
          <BookOpen size={18} />
        </div>
        <span className="font-semibold text-lg tracking-tight">Smart Library</span>
      </div>

      <nav className="flex-1 px-3 mt-2 space-y-1 overflow-y-auto">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-all duration-200 ${
                isActive
                  ? "bg-white text-primary font-medium shadow-sm"
                  : "text-white/75 hover:bg-white/10 hover:text-white hover:translate-x-0.5"
              }`
            }
          >
            <Icon
              size={18}
              className="shrink-0 transition-transform duration-200 group-hover:scale-110"
            />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <button
        onClick={logout}
        className="flex items-center gap-3 px-6 py-4 text-sm text-white/75 hover:text-white hover:bg-white/5 border-t border-white/10 transition-colors duration-200 shrink-0"
      >
        <LogOut size={18} />
        Logout
      </button>
    </div>
  );
}

export default function StudentLayout() {
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    // h-screen + overflow-hidden on the outer shell is what stops the whole
    // page from scrolling as one block — only <main> below gets its own
    // scrollbar. Sidebar and header are both `fixed`, so neither one moves
    // no matter how far the content area scrolls.
    <div className="h-screen overflow-hidden bg-cream">
      {/* Desktop sidebar — fixed, full viewport height, constant width */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-64 bg-primary text-white z-40">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar — slide-in drawer + backdrop */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm animate-fade-in"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-64 bg-primary text-white h-full animate-slide-in-left">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-4 text-white/70 hover:text-white"
              aria-label="Close menu"
            >
              <X size={20} />
            </button>
            <SidebarContent onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      {/* Fixed top navbar — spans the remaining width beside the sidebar */}
      <header className="fixed top-0 left-0 right-0 lg:left-64 h-16 z-30 bg-white border-b border-gray-100 shadow-sm flex items-center justify-between px-4 sm:px-8">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileOpen(true)}
            className="lg:hidden text-gray-500 hover:text-primary transition-colors"
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>
          <p className="text-sm font-medium text-gray-500">Student Dashboard</p>
        </div>

        <div className="flex items-center gap-4 sm:gap-5">
          <button
            className="text-gray-500 hover:text-primary transition-colors duration-200 hover:-translate-y-0.5"
            aria-label="Notifications"
          >
            <Bell size={18} />
          </button>
          <button
            className="text-gray-500 hover:text-primary transition-colors duration-200 hover:-translate-y-0.5"
            aria-label="Toggle dark mode"
          >
            <Moon size={18} />
          </button>
          <div className="flex items-center gap-2.5 pl-3 border-l border-gray-100">
            <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-sm font-medium shrink-0">
              {user?.firstName?.[0]}
            </div>
            <div className="hidden sm:block leading-tight">
              <p className="text-sm font-medium">{user?.firstName}</p>
              <p className="text-xs text-gray-400">Student</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main content — the ONLY scrollable region. pt-16 clears the fixed
          header; lg:pl-64 clears the fixed sidebar on desktop. */}
      <main className="h-full overflow-y-auto pt-16 lg:pl-64">
        <div className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </div>
      </main>

      <style>{`
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        .animate-fade-in { animation: fade-in 0.2s ease-out both; }

        @keyframes slide-in-left { from { transform: translateX(-100%); } to { transform: translateX(0); } }
        .animate-slide-in-left { animation: slide-in-left 0.25s cubic-bezier(0.16, 1, 0.3, 1) both; }

        @media (prefers-reduced-motion: reduce) {
          .animate-fade-in, .animate-slide-in-left { animation: none; }
        }
      `}</style>
    </div>
  );
}