import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import axiosClient from "../api/axiosClient";
import BookCover from "../components/BookCover";
import BookCard from "../components/BookCard";
import {
  Heart,
  Share2,
  BookOpen,
  Layers,
  Building2,
  Hash,
  Languages,
  BookMarked,
  CalendarClock,
  ArrowLeft,
} from "lucide-react";

// TODO: replace with real values from a settings/config endpoint if you add one later.
const BORROW_RULES = {
  maxBooks: 5,
  durationDays: 14,
  lateFeePerDay: 5,
  renewLimit: 1,
};

export default function BookDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [book, setBook] = useState(null);
  const [history, setHistory] = useState([]);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [wishlisted, setWishlisted] = useState(false);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError("");
    Promise.all([
      axiosClient.get(`/books/${id}`),
      axiosClient.get("/issues/my-history").catch(() => ({ data: [] })),
    ])
      .then(([bookRes, historyRes]) => {
        setBook(bookRes.data);
        setHistory(historyRes.data || []);
      })
      .catch((err) => setError(err?.message || "Failed to load this book"))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!book?.categoryName) return;
    axiosClient
      .get(`/books/search/category?category=${encodeURIComponent(book.categoryName)}&page=0&size=8`)
      .then((res) => setRelated((res.data.content || []).filter((b) => b.id !== book.id)))
      .catch(() => setRelated([]));
  }, [book]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 5000);
    return () => clearTimeout(t);
  }, [notice]);

  // The /issues/my-history payload doesn't confirm a bookId field, so we match
  // on bookId when present and fall back to title matching otherwise.
  // TODO: ask backend to include bookId on IssueResponse for a reliable match.
  const myActiveIssue = useMemo(() => {
    if (!book) return null;
    return history.find(
      (i) =>
        i.issueStatus === "ISSUED" &&
        (i.bookId ? i.bookId === book.id : i.bookTitle === book.title)
    );
  }, [history, book]);

  const daysLeft = useMemo(() => {
    if (!myActiveIssue) return null;
    const due = new Date(myActiveIssue.dueDate);
    const today = new Date();
    return Math.ceil((due - today) / (1000 * 60 * 60 * 24));
  }, [myActiveIssue]);

  const handleBorrow = () => {
    // TODO: only Admin can currently issue books — wire this to a real
    // student-facing borrow-request endpoint once one exists.
    setNotice({ type: "info", text: "Borrow requests currently go through library staff. Visit the desk or ask an admin to issue this book." });
  };

  const handleReturnOrRenew = (action) => {
    // TODO: wire to real return/renew endpoints once available.
    setNotice({
      type: "info",
      text: `${action === "renew" ? "Renew" : "Return"} requests currently go through library staff.`,
    });
  };

  const handleWishlist = () => {
    setWishlisted((w) => !w);
    axiosClient.post("/wishlist/toggle", { bookId: book.id }).catch(() => {});
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: book.title, url });
      } catch {
        /* user cancelled — no-op */
      }
    } else {
      await navigator.clipboard.writeText(url);
      setNotice({ type: "success", text: "Link copied to clipboard." });
    }
  };

  if (loading) return <p className="text-gray-400">Loading...</p>;
  if (error) return <p className="text-accent-red">{error}</p>;
  if (!book) return null;

  const available = (book.availableCopies ?? 0) > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-primary transition-colors"
      >
        <ArrowLeft size={15} /> Back
      </button>

      {notice && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className={`text-sm rounded-xl px-4 py-3 flex items-center justify-between border ${
            notice.type === "success"
              ? "bg-green-50 border-green-200 text-green-700"
              : "bg-amber-50 border-amber-200 text-amber-800"
          }`}
        >
          <span>{notice.text}</span>
          <button onClick={() => setNotice(null)} className="text-xs font-medium ml-3 shrink-0 opacity-70 hover:opacity-100">
            Dismiss
          </button>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-8">
        {/* LEFT — cover */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
        >
          <BookCover
            src={book.imageUrl}
            alt={book.title}
            zoomOnHover
            className="w-full aspect-[2/3] shadow-sm"
          />
        </motion.div>

        {/* RIGHT — details */}
        <div className="space-y-5">
          <div>
            <span className="inline-block px-2.5 py-1 rounded-full text-[11px] font-medium bg-primary/10 text-primary mb-2">
              {book.categoryName}
            </span>
            <h1 className="text-2xl font-semibold tracking-tight">{book.title}</h1>
            <p className="text-gray-400 mt-1">{book.authorName}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 bg-white rounded-2xl shadow-sm p-5">
            <DetailItem icon={Building2} label="Publisher" value={book.publisher} />
            <DetailItem icon={Hash} label="ISBN" value={book.isbn} />
            <DetailItem icon={Languages} label="Language" value={book.language} />
            <DetailItem icon={BookMarked} label="Edition" value={book.edition} />
            <DetailItem icon={CalendarClock} label="Published" value={book.publicationYear} />
            <DetailItem icon={Layers} label="Available Copies" value={`${book.availableCopies ?? 0}/${book.totalCopies ?? "—"}`} />
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-5">
            <h2 className="text-sm font-semibold mb-2">Description</h2>
            <p className="text-sm text-gray-500 leading-relaxed">
              {book.description || "No description available for this book yet."}
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap gap-3">
            {myActiveIssue ? (
              <>
                <ActionButton onClick={() => handleReturnOrRenew("return")} filled>
                  Return Book
                </ActionButton>
                <ActionButton onClick={() => handleReturnOrRenew("renew")}>
                  Renew Book
                </ActionButton>
              </>
            ) : (
              <ActionButton onClick={handleBorrow} disabled={!available} filled>
                {available ? "Borrow Book" : "Currently Unavailable"}
              </ActionButton>
            )}
            <button
              onClick={handleWishlist}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium border border-gray-200 text-gray-500 hover:border-accent-red hover:text-accent-red transition-colors"
            >
              <Heart size={15} className={wishlisted ? "fill-accent-red text-accent-red" : ""} />
              {wishlisted ? "Wishlisted" : "Add Wishlist"}
            </button>
            <button
              onClick={handleShare}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium border border-gray-200 text-gray-500 hover:border-primary hover:text-primary transition-colors"
            >
              <Share2 size={15} />
              Share
            </button>
          </div>

          {/* Borrow Information — no payment, ever */}
          <div className="bg-white rounded-2xl shadow-sm p-5">
            <h2 className="text-sm font-semibold mb-4">Borrow Information</h2>
            {myActiveIssue ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <InfoStat label="Borrow Date" value={myActiveIssue.issueDate} />
                <InfoStat label="Return Date" value={myActiveIssue.dueDate} />
                <InfoStat label="Duration" value={`${BORROW_RULES.durationDays} Days`} />
                <InfoStat
                  label="Status"
                  value={daysLeft < 0 ? "Overdue" : "Borrowed"}
                  tone={daysLeft < 0 ? "red" : "green"}
                />
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <InfoStat label="Available Copies" value={book.availableCopies ?? 0} />
                <InfoStat label="Max Duration" value={`${BORROW_RULES.durationDays} Days`} />
                <InfoStat
                  label="Status"
                  value={available ? "Available" : "Unavailable"}
                  tone={available ? "green" : "red"}
                />
              </div>
            )}
          </div>

          {/* Borrow rules */}
          <div className="bg-white rounded-2xl shadow-sm p-5">
            <h2 className="text-sm font-semibold mb-3">Borrow Rules</h2>
            <ul className="text-sm text-gray-500 space-y-2">
              <li>• Maximum {BORROW_RULES.maxBooks} books allowed at a time</li>
              <li>• Standard borrow duration is {BORROW_RULES.durationDays} days</li>
              <li>• Late returns are charged ₹{BORROW_RULES.lateFeePerDay} per day</li>
              <li>• Books can be renewed up to {BORROW_RULES.renewLimit} time{BORROW_RULES.renewLimit > 1 ? "s" : ""}, if no one else has requested it</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Related books */}
      {related.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <h2 className="text-sm font-semibold mb-4">Related Books</h2>
          <div className="flex gap-4 overflow-x-auto pb-2 -mx-1 px-1 scrollbar-thin">
            {related.map((b) => (
              <BookCard
                key={b.id}
                book={b}
                onOpen={(bk) => navigate(`/dashboard/books/${bk.id}`)}
                onBorrow={() => setNotice({ type: "info", text: "Borrow requests currently go through library staff." })}
                onToggleWishlist={() => {}}
              />
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}

function DetailItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-2">
      <Icon size={15} className="text-gray-300 mt-0.5 shrink-0" />
      <div>
        <p className="text-[11px] text-gray-400">{label}</p>
        <p className="text-sm font-medium text-gray-700">{value ?? "—"}</p>
      </div>
    </div>
  );
}

function InfoStat({ label, value, tone }) {
  const toneClass =
    tone === "red" ? "text-red-600" : tone === "green" ? "text-green-600" : "text-gray-700";
  return (
    <div>
      <p className="text-[11px] text-gray-400">{label}</p>
      <p className={`text-sm font-semibold mt-0.5 ${toneClass}`}>{value}</p>
    </div>
  );
}

function ActionButton({ children, onClick, filled, disabled }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
        disabled
          ? "bg-gray-100 text-gray-400 cursor-not-allowed"
          : filled
          ? "bg-primary text-white hover:opacity-90"
          : "border border-gray-200 text-gray-600 hover:border-primary hover:text-primary"
      }`}
    >
      {children}
    </button>
  );
}