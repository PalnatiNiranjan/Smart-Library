import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import axiosClient from "../api/axiosClient";
import StatCard from "../components/StatCard";
import BookCard from "../components/BookCard";
import CircularProgress from "../components/CircularProgress";
import BookCover from "../components/BookCover";
import {
  BookOpen,
  CalendarClock,
  DollarSign,
  Gauge,
  Search,
  Flame,
  RotateCcw,
  ArrowRight,
  Grid3x3,
  History as HistoryIcon,
  Heart,
  UserRound,
  BookPlus,
  RefreshCcw,
} from "lucide-react";

// TODO: wire this up to the real per-student limit once the backend exposes it
// (e.g. from a /students/profile endpoint). Kept as a constant so the UI has
// something sensible to render against in the meantime.
const BORROW_LIMIT = 5;
const READING_GOAL = 5;

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0 },
};

// Shared card shell — 18px radius, soft layered shadow, generous padding,
// gentle hover lift. Every white panel below uses this same className
// string so the dashboard reads as one consistent system rather than a
// pile of differently-styled boxes.
const CARD = "bg-white rounded-[18px] shadow-[0_2px_10px_rgba(0,0,0,0.04),0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] transition-shadow duration-300 p-6";

export default function StudentDashboard() {
  const navigate = useNavigate();

  const [history, setHistory] = useState([]);
  const [fines, setFines] = useState([]);
  const [recentBooks, setRecentBooks] = useState([]);
  const [wishlistedIds, setWishlistedIds] = useState(new Set());
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [booksLoading, setBooksLoading] = useState(true);
  const [error, setError] = useState("");
  const [borrowNotice, setBorrowNotice] = useState(null);

  useEffect(() => {
    Promise.all([
      axiosClient.get("/issues/my-history"),
      axiosClient.get("/fines/my-fines"),
    ])
      .then(([historyRes, finesRes]) => {
        setHistory(historyRes.data);
        setFines(finesRes.data);
      })
      .catch((err) => setError(err?.message || "Failed to load your data"))
      .finally(() => setLoading(false));

    // Recently added books — newest first, straight from the catalog.
    // Adjust sortBy to whatever field your /books endpoint actually supports
    // for "newest" (id desc works as a reasonable proxy if createdAt isn't exposed).
    axiosClient
      .get("/books?page=0&size=12&sortBy=id&direction=desc")
      .then((res) => setRecentBooks(res.data.content || []))
      .catch(() => setRecentBooks([]))
      .finally(() => setBooksLoading(false));
  }, []);

  const activeIssues = useMemo(
    () => history.filter((i) => i.issueStatus === "ISSUED"),
    [history]
  );

  const overdueCount = useMemo(
    () => activeIssues.filter((i) => new Date(i.dueDate) < new Date()).length,
    [activeIssues]
  );

  const dueTomorrowCount = useMemo(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return activeIssues.filter((i) => {
      const due = new Date(i.dueDate);
      return due.toDateString() === tomorrow.toDateString();
    }).length;
  }, [activeIssues]);

  const totalUnpaid = useMemo(
    () =>
      fines
        .filter((f) => f.fineStatus === "UNPAID")
        .reduce((sum, f) => sum + Number(f.fineAmount || 0), 0),
    [fines]
  );

  const upcomingDue = useMemo(
    () =>
      activeIssues
        .slice()
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
        .slice(0, 4)
        .map((issue) => {
          const due = new Date(issue.dueDate);
          const today = new Date();
          const daysLeft = Math.ceil((due - today) / (1000 * 60 * 60 * 24));
          let tone = "green";
          if (daysLeft < 0) tone = "red";
          else if (daysLeft <= 5) tone = "orange";
          return { ...issue, daysLeft, tone };
        }),
    [activeIssues]
  );

  const booksCompleted = useMemo(
    () => history.filter((i) => i.issueStatus === "RETURNED").length,
    [history]
  );

  const recentActivity = useMemo(
    () =>
      history
        .slice()
        .sort(
          (a, b) =>
            new Date(b.returnDate || b.issueDate) -
            new Date(a.returnDate || a.issueDate)
        )
        .slice(0, 6)
        .map((issue) => ({
          id: issue.id,
          title: issue.bookTitle,
          type: issue.issueStatus === "RETURNED" ? "returned" : "borrowed",
          date: issue.issueStatus === "RETURNED" ? issue.returnDate : issue.issueDate,
        })),
    [history]
  );

  const recommendedBooks = useMemo(() => {
    if (!recentBooks.length) return [];
    const categoryCounts = {};
    history.forEach((i) => {
      if (i.categoryName) categoryCounts[i.categoryName] = (categoryCounts[i.categoryName] || 0) + 1;
    });
    const topCategory = Object.keys(categoryCounts).sort(
      (a, b) => categoryCounts[b] - categoryCounts[a]
    )[0];

    const borrowedTitles = new Set(history.map((i) => i.bookTitle));
    const pool = topCategory
      ? recentBooks.filter((b) => b.categoryName === topCategory)
      : recentBooks;

    return pool.filter((b) => !borrowedTitles.has(b.title)).slice(0, 6);
  }, [recentBooks, history]);

  const toggleWishlist = (book) => {
    setWishlistedIds((prev) => {
      const next = new Set(prev);
      next.has(book.id) ? next.delete(book.id) : next.add(book.id);
      return next;
    });
    // Best-effort sync — ignored if the endpoint isn't available yet.
    axiosClient.post("/wishlist/toggle", { bookId: book.id }).catch(() => {});
  };

  const handleBorrow = (book) => {
    // Borrowing is currently an Admin-only action (books are issued from the
    // Admin panel, not requested by students) — so instead of pretending this
    // button does something it can't, we tell the student clearly what to do.
    // TODO: once a real student-facing "request to borrow" endpoint exists,
    // replace this with an axiosClient.post(...) call.
    setBorrowNotice(book.title);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (search.trim()) navigate(`/dashboard/browse?q=${encodeURIComponent(search.trim())}`);
  };

  useEffect(() => {
    if (!borrowNotice) return;
    const t = setTimeout(() => setBorrowNotice(null), 5000);
    return () => clearTimeout(t);
  }, [borrowNotice]);

  if (loading) return <p className="text-gray-400">Loading...</p>;
  if (error) return <p className="text-accent-red">{error}</p>;

  return (
    <motion.div
      initial="hidden"
      animate="show"
      transition={{ staggerChildren: 0.06 }}
      className="space-y-6"
    >
      {borrowNotice && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-xl px-4 py-3 flex items-center justify-between"
        >
          <span>
            <strong>{borrowNotice}</strong> — borrow requests currently go through library
            staff. Visit the desk or ask an admin to issue this book to you.
          </span>
          <button
            onClick={() => setBorrowNotice(null)}
            className="text-amber-600 hover:text-amber-800 text-xs font-medium ml-3 shrink-0"
          >
            Dismiss
          </button>
        </motion.div>
      )}

      {/* SECTION 1 — Greeting */}
      <motion.div variants={fadeUp}>
        <h1 className="text-3xl md:text-[32px] font-bold tracking-tight">Good Morning, Niranjan 👋</h1>
        <p className="text-base text-gray-400 mt-1.5">Keep reading, keep growing!</p>
      </motion.div>

      {/* SECTION 2 — Search */}
      <motion.form
        variants={fadeUp}
        onSubmit={handleSearchSubmit}
        className="flex items-center gap-2.5 bg-white rounded-xl border border-gray-200 px-4 py-3.5 shadow-sm transition-shadow duration-300 focus-within:shadow-[0_4px_20px_rgba(0,0,0,0.08)] focus-within:border-primary/40 focus-within:ring-2 focus-within:ring-primary/10"
      >
        <Search size={16} className="text-gray-400 shrink-0" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search books, author, ISBN or category..."
          className="flex-1 outline-none text-sm bg-transparent"
        />
      </motion.form>

      {/* SECTION 3 — Stat cards */}
      <motion.div
        variants={fadeUp}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <StatCard
          icon={BookOpen}
          label="Borrowed Books"
          value={activeIssues.length}
          color="bg-primary"
          iconColor="text-primary"
        />
        <StatCard
          icon={CalendarClock}
          label="Books Due Tomorrow"
          value={dueTomorrowCount}
          color="bg-accent-yellow"
          iconColor="text-accent-yellow"
          trend={overdueCount > 0 ? `${overdueCount} overdue` : undefined}
        />
        <StatCard
          icon={Grid3x3}
          label="Available Books"
          value={recentBooks.length ? recentBooks.filter((b) => b.availableCopies > 0).length : "—"}
          color="bg-accent-blue"
          iconColor="text-accent-blue"
        />
        <StatCard
          icon={Gauge}
          label="Borrowing Limit"
          value={`${activeIssues.length}/${BORROW_LIMIT}`}
          color="bg-accent-red"
          iconColor="text-accent-red"
          trend={totalUnpaid > 0 ? `₹${totalUnpaid.toFixed(2)} unpaid` : undefined}
        />
      </motion.div>

      {/* SECTION 4 — Recently added books */}
      <motion.div variants={fadeUp} className={CARD}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold">Recently Added Books</h2>
          <button
            onClick={() => navigate("/dashboard/browse")}
            className="text-xs text-primary flex items-center gap-1 hover:gap-1.5 transition-all duration-200 hover:underline"
          >
            View All <ArrowRight size={12} />
          </button>
        </div>

        {booksLoading ? (
          <p className="text-sm text-gray-400">Loading books...</p>
        ) : recentBooks.length === 0 ? (
          <p className="text-sm text-gray-400">No books available yet.</p>
        ) : (
          <div className="flex gap-4 overflow-x-auto pb-2 -mx-1 px-1 scrollbar-thin">
            {recentBooks.map((book) => (
              <BookCard
                key={book.id}
                book={{ ...book, wishlisted: wishlistedIds.has(book.id) }}
                onBorrow={handleBorrow}
                onToggleWishlist={toggleWishlist}
                onOpen={(b) => navigate(`/dashboard/books/${b.id}`)}
              />
            ))}
          </div>
        )}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* SECTION 5 — Upcoming due books */}
        <motion.div variants={fadeUp} className={`lg:col-span-2 ${CARD}`}>
          <h2 className="text-base font-semibold mb-5">Upcoming Due Books</h2>
          {upcomingDue.length === 0 ? (
            <p className="text-sm text-gray-400">Nothing due soon — you're all caught up.</p>
          ) : (
            <div className="space-y-1">
              {upcomingDue.map((issue) => {
                const toneMap = {
                  green: "bg-green-100 text-green-700",
                  orange: "bg-orange-100 text-orange-700",
                  red: "bg-red-100 text-red-700",
                };
                const label =
                  issue.daysLeft < 0
                    ? `${Math.abs(issue.daysLeft)}d overdue`
                    : issue.daysLeft === 0
                    ? "Due today"
                    : `${issue.daysLeft}d left`;
                return (
                  <div
                    key={issue.id}
                    className="flex items-center justify-between border-b border-gray-50 last:border-0 py-3.5 first:pt-0 last:pb-0 rounded-lg hover:bg-gray-50/60 transition-colors duration-200 px-2 -mx-2"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <BookCover
                        src={issue.imageUrl}
                        alt={issue.bookTitle}
                        className="w-10 h-14 shrink-0 rounded-md shadow-sm"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{issue.bookTitle}</p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          Borrowed {issue.issueDate} · Due {issue.dueDate}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${toneMap[issue.tone]}`}>
                        {label}
                      </span>
                      <button
                        className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-primary transition-colors duration-200"
                        aria-label="Renew"
                      >
                        <RefreshCcw size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>

        {/* SECTION 6 + 7 — Reading progress + streak */}
        <motion.div variants={fadeUp} className="space-y-6">
          <div className={`${CARD} flex items-center gap-4`}>
            <CircularProgress value={Math.min(booksCompleted, READING_GOAL)} max={READING_GOAL} />
            <div>
              <h3 className="text-sm font-semibold">Reading Progress</h3>
              <p className="text-xs text-gray-400 mt-1">
                {booksCompleted}/{READING_GOAL} books completed this month
              </p>
            </div>
          </div>

          <div className={`${CARD} flex items-center gap-4`}>
            <motion.div
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
              className="w-12 h-12 rounded-2xl bg-orange-50 flex items-center justify-center shrink-0"
            >
              <Flame size={22} className="text-orange-500" />
            </motion.div>
            <div>
              <h3 className="text-sm font-semibold">Reading Streak</h3>
              {/* TODO: source from a real streak field once the backend tracks it */}
              <p className="text-xs text-gray-400 mt-1">7 Days current streak</p>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* SECTION 8 — Activity timeline */}
        <motion.div variants={fadeUp} className={`lg:col-span-2 ${CARD}`}>
          <h2 className="text-base font-semibold mb-5">Recent Activity</h2>
          {recentActivity.length === 0 ? (
            <p className="text-sm text-gray-400">No borrowing history yet.</p>
          ) : (
            <div className="relative pl-5">
              <div className="absolute left-[7px] top-1 bottom-1 w-px bg-gray-100" />
              <div className="space-y-5">
                {recentActivity.map((item) => (
                  <div
                    key={`${item.id}-${item.type}`}
                    className="relative rounded-lg hover:bg-gray-50/60 transition-colors duration-200 -ml-2 pl-2 py-1"
                  >
                    <span
                      className={`absolute -left-3 top-2 w-3.5 h-3.5 rounded-full border-2 border-white ${
                        item.type === "returned" ? "bg-green-500" : "bg-primary"
                      }`}
                    />
                    <p className="text-sm font-medium">
                      {item.type === "returned" ? "Returned" : "Borrowed"}{" "}
                      <span className="font-normal text-gray-500">{item.title}</span>
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">{item.date}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>

        {/* SECTION 10 — Quick actions */}
        <motion.div variants={fadeUp} className={CARD}>
          <h2 className="text-base font-semibold mb-5">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: BookPlus, label: "Borrow Book", to: "/dashboard/browse" },
              { icon: Grid3x3, label: "Categories", to: "/dashboard/browse" },
              { icon: HistoryIcon, label: "History", to: "/dashboard/history" },
              { icon: Heart, label: "Wishlist", to: "/dashboard/wishlist" },
              { icon: UserRound, label: "Profile", to: "/dashboard/profile" },
            ].map(({ icon: Icon, label, to }) => (
              <button
                key={label}
                onClick={() => navigate(to)}
                className="flex flex-col items-center justify-center gap-2 py-4 rounded-xl bg-gray-50 hover:bg-primary/5 hover:text-primary text-gray-500 transition-all duration-200 hover:-translate-y-0.5"
              >
                <Icon size={18} />
                <span className="text-xs font-medium">{label}</span>
              </button>
            ))}
          </div>
        </motion.div>
      </div>

      {/* SECTION 9 — Recommended books */}
      {recommendedBooks.length > 0 && (
        <motion.div variants={fadeUp} className={CARD}>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-semibold">Recommended For You</h2>
              <p className="text-xs text-gray-400 mt-0.5">Based on what you've been reading</p>
            </div>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2 -mx-1 px-1 scrollbar-thin">
            {recommendedBooks.map((book) => (
              <BookCard
                key={book.id}
                book={{ ...book, wishlisted: wishlistedIds.has(book.id) }}
                onBorrow={handleBorrow}
                onToggleWishlist={toggleWishlist}
                onOpen={(b) => navigate(`/dashboard/books/${b.id}`)}
              />
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}