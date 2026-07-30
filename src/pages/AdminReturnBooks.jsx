import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axiosClient from "../api/axiosClient";
import BookCover from "../components/BookCover";
import { Search, ScanLine, QrCode, CheckCircle2, AlertCircle, User, Calendar, Clock } from "lucide-react";

const CARD = "bg-white rounded-[20px] shadow-[0_2px_10px_rgba(0,0,0,0.04),0_1px_3px_rgba(0,0,0,0.06)] p-6";

export default function AdminReturnBooks() {
  const [activeIssues, setActiveIssues] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [returningId, setReturningId] = useState(null);
  const [result, setResult] = useState(null); // holds fine info after a return

  const fetchActiveIssues = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get("/issues/active");
      setActiveIssues(res.data);
    } catch (err) {
      setError(err?.message || "Failed to load active issues");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActiveIssues();
  }, []);

  const filtered = activeIssues.filter((issue) =>
    `${issue.studentName} ${issue.bookTitle}`.toLowerCase().includes(search.toLowerCase())
  );

  const isOverdue = (dueDate) => new Date(dueDate) < new Date();

  const daysLate = (dueDate) => {
    const diff = Math.ceil((new Date() - new Date(dueDate)) / 86400000);
    return diff > 0 ? diff : 0;
  };

  const handleReturn = async (issue) => {
    if (!window.confirm(`Mark "${issue.bookTitle}" as returned for ${issue.studentName}?`)) return;
    setReturningId(issue.id);
    setError("");
    setResult(null);
    try {
      const res = await axiosClient.put(`/issues/${issue.id}/return`);
      setResult(res.data); // updated IssueResponse — may include fine info depending on backend
      fetchActiveIssues();
    } catch (err) {
      setError(err?.message || "Failed to return book");
    } finally {
      setReturningId(null);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
    >
      <div>
        <p className="text-xs text-gray-400 flex items-center gap-1.5">
          <span>🏠 Dashboard</span>
          <span className="text-gray-300">/</span>
          <span>📚 Library</span>
          <span className="text-gray-300">/</span>
          <span className="text-gray-500">Return Book</span>
        </p>
        <h1 className="text-[28px] sm:text-[32px] font-bold tracking-tight mt-2">Return Book</h1>
        <p className="text-gray-400 mt-1">Find an active issue and mark it returned.</p>
      </div>

      {/* Scan-styled search card — visual only: this is the same text
          search as before, styled to read as a "scan" affordance. No
          actual camera/barcode scanning is wired up (would need a new
          browser camera integration, which is a real feature, not a
          UI change — happy to build it separately if you want it real). */}
      <div className={CARD}>
        <div className="flex items-center gap-3 border-2 border-dashed border-gray-200 rounded-2xl px-5 py-4 focus-within:border-primary/40 focus-within:border-solid transition-all duration-200">
          <ScanLine size={20} className="text-primary shrink-0" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student or book title..."
            className="flex-1 outline-none text-sm bg-transparent"
          />
          <QrCode size={18} className="text-gray-300 shrink-0" />
        </div>
      </div>

      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2 text-sm text-accent-red bg-red-50 border border-red-100 rounded-xl px-4 py-3"
          >
            <AlertCircle size={15} className="shrink-0" /> {error}
          </motion.p>
        )}
        {result && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-start gap-2.5 text-sm text-green-700 bg-green-50 border border-green-100 rounded-xl px-4 py-3"
          >
            <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
            <span>
              Book returned successfully.
              {result.issueStatus === "RETURNED" && result.dueDate && isOverdue(result.dueDate) && (
                <> This return was late — a fine may have been applied. Check the Fines page for the exact amount.</>
              )}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active issues as return cards */}
      {loading ? (
        <p className="text-sm text-gray-400">Loading...</p>
      ) : filtered.length === 0 ? (
        <div className={`${CARD} text-center text-gray-400 text-sm`}>No active issues found</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((issue) => {
            const overdue = isOverdue(issue.dueDate);
            const late = daysLate(issue.dueDate);
            return (
              <motion.div
                key={issue.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.25 }}
                className="bg-white rounded-[20px] shadow-[0_2px_10px_rgba(0,0,0,0.04),0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] transition-shadow duration-300 p-5"
              >
                <div className="flex gap-3">
                  {/* No imageUrl on IssueResponse from the backend — BookCover
                      falls back to its built-in premium hardcover graphic
                      automatically, so this never shows a broken image. */}
                  <BookCover
                    src={issue.imageUrl}
                    alt={issue.bookTitle}
                    className="w-16 h-22 shrink-0 rounded-lg shadow-sm"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold leading-tight truncate">{issue.bookTitle}</p>
                    <p className="text-xs text-gray-400 mt-1 flex items-center gap-1.5">
                      <User size={11} /> {issue.studentName}
                    </p>
                    <span
                      className={`inline-block mt-2 text-[10px] font-medium px-2 py-0.5 rounded-full ${
                        overdue ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"
                      }`}
                    >
                      {overdue ? `Overdue · ${late}d late` : "On Time"}
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-50 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <Calendar size={12} /> Issued {issue.issueDate}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <Clock size={12} /> Due {issue.dueDate}
                  </div>
                </div>

                <button
                  onClick={() => handleReturn(issue)}
                  disabled={returningId === issue.id}
                  className="mt-4 w-full bg-primary hover:bg-primary-dark text-white text-sm font-medium py-2.5 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 disabled:hover:translate-y-0"
                >
                  {returningId === issue.id ? "Returning..." : "Return Book"}
                </button>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}