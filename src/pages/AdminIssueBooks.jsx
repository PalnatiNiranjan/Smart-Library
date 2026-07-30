import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axiosClient from "../api/axiosClient";
import BookCover from "../components/BookCover";
import {
  Search,
  User,
  BookOpen,
  Calendar,
  Clock,
  X,
  CheckCircle2,
  AlertCircle,
  Building2,
  GraduationCap,
  Hash,
  MapPin,
  Globe,
  Building,
  CalendarDays,
} from "lucide-react";

const CARD = "bg-white rounded-[20px] shadow-[0_2px_10px_rgba(0,0,0,0.04),0_1px_3px_rgba(0,0,0,0.06)] p-6";
const LOAN_DAYS = 14;

/* Soft, low-opacity decorative book stack — pure CSS, echoes the landing
   page's hero illustration at a fraction of the visual weight so it sits
   quietly behind the preview card instead of competing with it. */
function DecorativeBookStack() {
  return (
    <div className="relative h-16 opacity-[0.14] pointer-events-none select-none flex items-end justify-center gap-1">
      {[
        { w: 46, h: 10, c: "#3d2718" },
        { w: 42, h: 9, c: "#6e1f2a" },
        { w: 44, h: 10, c: "#163a2b" },
        { w: 38, h: 8, c: "#8c5c35" },
      ].map((b, i) => (
        <div
          key={i}
          className="rounded-[3px]"
          style={{ width: b.w, height: b.h, background: b.c, transform: `rotate(${(i - 1.5) * 2}deg)` }}
        />
      ))}
      <svg viewBox="0 0 60 80" width="20" height="26" className="text-primary-light -ml-1">
        <path
          d="M30 78C30 78 6 62 8 34C10 10 30 2 30 2C30 2 50 10 52 34C54 62 30 78 30 78Z"
          fill="currentColor"
        />
      </svg>
    </div>
  );
}

function DetailRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-2.5 text-sm">
      <Icon size={14} className="text-gray-400 shrink-0" />
      <span className="text-gray-400 w-24 shrink-0">{label}</span>
      <span className="font-medium text-gray-700 truncate">{value ?? "—"}</span>
    </div>
  );
}

export default function AdminIssueBooks() {
  const [students, setStudents] = useState([]);
  const [books, setBooks] = useState([]);
  const [studentSearch, setStudentSearch] = useState("");
  const [bookSearch, setBookSearch] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [selectedBookId, setSelectedBookId] = useState("");
  const [issuing, setIssuing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [activeIssues, setActiveIssues] = useState([]);
  const [loadingIssues, setLoadingIssues] = useState(true);

  const fetchDropdownData = async () => {
    try {
      const [studentsRes, booksRes] = await Promise.all([
        axiosClient.get("/students"),
        axiosClient.get("/books/available"),
      ]);
      setStudents(studentsRes.data);
      setBooks(booksRes.data.content || booksRes.data);
    } catch (err) {
      setError(err?.message || "Failed to load students/books");
    }
  };

  const fetchActiveIssues = async () => {
    setLoadingIssues(true);
    try {
      const res = await axiosClient.get("/issues/active");
      setActiveIssues(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingIssues(false);
    }
  };

  useEffect(() => {
    fetchDropdownData();
    fetchActiveIssues();
  }, []);

  const filteredStudents = (Array.isArray(students) ? students : []).filter((s) =>
    `${s.firstName} ${s.lastName} ${s.studentId}`.toLowerCase().includes(studentSearch.toLowerCase())
  );
  const filteredBooks = (Array.isArray(books) ? books : []).filter((b) =>
    `${b.title} ${b.authorName}`.toLowerCase().includes(bookSearch.toLowerCase())
  );

  const handleIssue = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!selectedStudentId || !selectedBookId) {
      setError("Please select both a student and a book");
      return;
    }
    setIssuing(true);
    try {
      await axiosClient.post("/issues/issue", {
        studentId: Number(selectedStudentId),
        bookId: Number(selectedBookId),
      });
      setSuccess("Book issued successfully");
      setSelectedStudentId("");
      setSelectedBookId("");
      setStudentSearch("");
      setBookSearch("");
      fetchDropdownData(); // refresh available copies
      fetchActiveIssues();
    } catch (err) {
      setError(err?.message || "Failed to issue book");
    } finally {
      setIssuing(false);
    }
  };

  // UI-only reset — clears local selection/search state, no API call.
  const handleCancel = () => {
    setSelectedStudentId("");
    setSelectedBookId("");
    setStudentSearch("");
    setBookSearch("");
    setError("");
    setSuccess("");
  };

  const selectedStudent = students.find((s) => s.id === Number(selectedStudentId));
  const selectedBook = books.find((b) => b.id === Number(selectedBookId));

  const issueDateLabel = new Date().toLocaleDateString();
  const dueDateLabel = new Date(Date.now() + LOAN_DAYS * 86400000).toLocaleDateString();

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
    >
      {/* Breadcrumb + header */}
      <div>
        <p className="text-xs text-gray-400 flex items-center gap-1.5">
          <span>🏠 Dashboard</span>
          <span className="text-gray-300">/</span>
          <span>📚 Library</span>
          <span className="text-gray-300">/</span>
          <span className="text-gray-500">Issue Book</span>
        </p>
        <h1 className="text-[28px] sm:text-[32px] font-bold tracking-tight mt-2">Issue Book</h1>
        <p className="text-gray-400 mt-1">Issue books to students using an intuitive workflow.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-6 items-start">
        {/* LEFT COLUMN — form */}
        <form onSubmit={handleIssue} className="space-y-5">
          {/* Student selection */}
          <div className={CARD}>
            <h2 className="text-lg font-semibold">Student</h2>
            <div className="h-px bg-gray-100 my-4" />

            {selectedStudent ? (
              <div className="flex items-center justify-between border border-primary/20 bg-primary/5 rounded-xl px-4 py-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center text-sm font-medium shrink-0">
                    {selectedStudent.firstName?.[0]}
                    {selectedStudent.lastName?.[0]}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">
                      {selectedStudent.firstName} {selectedStudent.lastName}
                    </p>
                    <p className="text-xs text-gray-400">
                      {selectedStudent.studentId}
                      {selectedStudent.department ? ` · ${selectedStudent.department}` : ""}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedStudentId("")}
                  className="text-xs text-primary font-medium hover:underline shrink-0 ml-2"
                >
                  Change
                </button>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-2.5 border border-gray-200 rounded-xl px-4 py-3 shadow-sm transition-shadow duration-200 focus-within:shadow-[0_0_0_3px_rgba(20,90,70,0.1)] focus-within:border-primary/40">
                  <Search size={16} className="text-gray-400 shrink-0" />
                  <input
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    placeholder="Search by name or student ID..."
                    className="flex-1 outline-none text-sm bg-transparent"
                  />
                </div>
                <div className="mt-2 max-h-64 overflow-y-auto space-y-1">
                  {filteredStudents.length === 0 ? (
                    <p className="text-xs text-gray-400 px-2 py-3">No students found</p>
                  ) : (
                    filteredStudents.slice(0, 8).map((s) => (
                      <button
                        type="button"
                        key={s.id}
                        onClick={() => setSelectedStudentId(String(s.id))}
                        className="w-full flex items-center gap-3 text-left px-3 py-2.5 rounded-xl hover:bg-cream transition-colors duration-150"
                      >
                        <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-medium shrink-0">
                          {s.firstName?.[0]}
                          {s.lastName?.[0]}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium truncate">
                            {s.firstName} {s.lastName}
                          </p>
                          <p className="text-xs text-gray-400 truncate">
                            {s.studentId}
                            {s.department ? ` · ${s.department}` : ""}
                            {s.year ? ` · Year ${s.year}` : ""}
                          </p>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Book selection */}
          <div className={CARD}>
            <h2 className="text-lg font-semibold">Book</h2>
            <div className="h-px bg-gray-100 my-4" />

            {selectedBook ? (
              <div className="flex items-center justify-between border border-primary/20 bg-primary/5 rounded-xl px-4 py-3">
                <div className="flex items-center gap-3 min-w-0">
                  <BookCover src={selectedBook.imageUrl} alt={selectedBook.title} className="w-9 h-12 shrink-0 rounded-md" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{selectedBook.title}</p>
                    <p className="text-xs text-gray-400 truncate">
                      {selectedBook.authorName} · {selectedBook.availableCopies} available
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedBookId("")}
                  className="text-xs text-primary font-medium hover:underline shrink-0 ml-2"
                >
                  Change
                </button>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-2.5 border border-gray-200 rounded-xl px-4 py-3 shadow-sm transition-shadow duration-200 focus-within:shadow-[0_0_0_3px_rgba(20,90,70,0.1)] focus-within:border-primary/40">
                  <Search size={16} className="text-gray-400 shrink-0" />
                  <input
                    value={bookSearch}
                    onChange={(e) => setBookSearch(e.target.value)}
                    placeholder="Search by title or author..."
                    className="flex-1 outline-none text-sm bg-transparent"
                  />
                </div>
                <div className="mt-2 max-h-72 overflow-y-auto space-y-1">
                  {filteredBooks.length === 0 ? (
                    <p className="text-xs text-gray-400 px-2 py-3">No available books found</p>
                  ) : (
                    filteredBooks.slice(0, 8).map((b) => (
                      <button
                        type="button"
                        key={b.id}
                        onClick={() => setSelectedBookId(String(b.id))}
                        className="w-full flex items-center gap-3 text-left px-3 py-2.5 rounded-xl hover:bg-cream transition-colors duration-150"
                      >
                        <BookCover src={b.imageUrl} alt={b.title} className="w-9 h-12 shrink-0 rounded-md" />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium truncate">{b.title}</p>
                          <p className="text-xs text-gray-400 truncate">
                            {b.authorName}
                            {b.categoryName ? ` · ${b.categoryName}` : ""}
                          </p>
                        </div>
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-green-100 text-green-700 shrink-0">
                          {b.availableCopies} left
                        </span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Dates */}
          <div className={CARD}>
            <h2 className="text-lg font-semibold">Dates</h2>
            <div className="h-px bg-gray-100 my-4" />
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <Calendar size={16} className="text-primary" />
                </div>
                <div>
                  <p className="text-xs text-gray-400">Issue Date</p>
                  <p className="text-sm font-medium">{issueDateLabel}</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-accent-yellow/10 flex items-center justify-center shrink-0">
                  <Clock size={16} className="text-accent-yellow" />
                </div>
                <div>
                  <p className="text-xs text-gray-400">Due Date ({LOAN_DAYS}-day loan)</p>
                  <p className="text-sm font-medium">{dueDateLabel}</p>
                </div>
              </div>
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
            {success && (
              <motion.p
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2 text-sm text-green-700 bg-green-50 border border-green-100 rounded-xl px-4 py-3"
              >
                <CheckCircle2 size={15} className="shrink-0" /> {success}
              </motion.p>
            )}
          </AnimatePresence>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={issuing}
              className="flex-1 bg-primary hover:bg-primary-dark text-white rounded-xl py-3 font-medium text-sm shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {issuing ? "Issuing..." : "Issue Book"}
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="px-6 border border-gray-200 hover:border-gray-300 text-gray-500 hover:text-gray-700 rounded-xl text-sm font-medium transition-colors duration-200"
            >
              Cancel
            </button>
          </div>
        </form>

        {/* RIGHT COLUMN — live preview */}
        <div className="space-y-5 lg:sticky lg:top-24">
          <div className={CARD}>
            <h3 className="text-sm font-semibold text-gray-500 mb-4">Live Preview</h3>

            {selectedBook ? (
              <motion.div
                key={selectedBook.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex justify-center mb-4">
                  <BookCover
                    src={selectedBook.imageUrl}
                    alt={selectedBook.title}
                    className="w-32 aspect-[2/3] rounded-xl shadow-md"
                  />
                </div>
                <div className="text-center mb-4">
                  <p className="font-semibold leading-snug">{selectedBook.title}</p>
                  <p className="text-sm text-gray-400 mt-0.5">{selectedBook.authorName}</p>
                  <span
                    className={`inline-block mt-2 text-[10px] font-medium px-2.5 py-1 rounded-full ${
                      selectedBook.availableCopies > 0
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {selectedBook.availableCopies > 0 ? "Available" : "Unavailable"}
                  </span>
                </div>

                <div className="space-y-2.5 border-t border-gray-100 pt-4">
                  <DetailRow icon={Building2} label="Category" value={selectedBook.categoryName} />
                  <DetailRow icon={Hash} label="ISBN" value={selectedBook.isbn} />
                  <DetailRow icon={BookOpen} label="Copies" value={selectedBook.availableCopies} />
                  <DetailRow icon={MapPin} label="Shelf" value={selectedBook.shelfLocation} />
                  <DetailRow icon={Globe} label="Language" value={selectedBook.language} />
                  <DetailRow icon={Building} label="Publisher" value={selectedBook.publisher} />
                  <DetailRow icon={CalendarDays} label="Year" value={selectedBook.publicationYear} />
                </div>
              </motion.div>
            ) : (
              <div className="py-10 text-center">
                <div className="w-20 h-28 mx-auto rounded-xl bg-gray-50 border border-dashed border-gray-200 flex items-center justify-center mb-3">
                  <BookOpen size={22} className="text-gray-300" />
                </div>
                <p className="text-sm text-gray-400">Select a book to preview it here</p>
              </div>
            )}

            <DecorativeBookStack />
          </div>

          {/* Issue summary */}
          <div className={CARD}>
            <h3 className="text-sm font-semibold text-gray-500 mb-4">Issue Summary</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-2.5 text-sm">
                <User size={14} className="text-gray-400 shrink-0" />
                <span className="text-gray-400 w-24 shrink-0">Student</span>
                <span className="font-medium truncate">
                  {selectedStudent ? `${selectedStudent.firstName} ${selectedStudent.lastName}` : "—"}
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-sm">
                <BookOpen size={14} className="text-gray-400 shrink-0" />
                <span className="text-gray-400 w-24 shrink-0">Book</span>
                <span className="font-medium truncate">{selectedBook?.title || "—"}</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm">
                <Calendar size={14} className="text-gray-400 shrink-0" />
                <span className="text-gray-400 w-24 shrink-0">Issue Date</span>
                <span className="font-medium">{issueDateLabel}</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm">
                <Clock size={14} className="text-gray-400 shrink-0" />
                <span className="text-gray-400 w-24 shrink-0">Due Date</span>
                <span className="font-medium">{dueDateLabel}</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm">
                <GraduationCap size={14} className="text-gray-400 shrink-0" />
                <span className="text-gray-400 w-24 shrink-0">Loan Length</span>
                <span className="font-medium">{LOAN_DAYS} days</span>
              </div>
              <div className="pt-2 border-t border-gray-100 text-xs text-gray-400 leading-relaxed">
                Late returns are subject to your library's fine policy — see the Fines page for exact rates.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Currently issued books */}
      <div>
        <h2 className="text-sm font-semibold text-gray-700 mb-3">Currently Issued Books</h2>
        <div className="bg-white rounded-[20px] shadow-[0_2px_10px_rgba(0,0,0,0.04),0_1px_3px_rgba(0,0,0,0.06)] overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-400 border-b border-gray-100">
                <th className="px-5 py-3 font-medium">Student</th>
                <th className="px-5 py-3 font-medium">Book</th>
                <th className="px-5 py-3 font-medium">Issue Date</th>
                <th className="px-5 py-3 font-medium">Due Date</th>
              </tr>
            </thead>
            <tbody>
              {loadingIssues ? (
                <tr><td colSpan={4} className="px-5 py-6 text-center text-gray-400">Loading...</td></tr>
              ) : activeIssues.length === 0 ? (
                <tr><td colSpan={4} className="px-5 py-6 text-center text-gray-400">No active issues</td></tr>
              ) : (
                activeIssues.map((issue) => (
                  <tr key={issue.id} className="border-b border-gray-50 last:border-0 hover:bg-cream/60 transition-colors duration-150">
                    <td className="px-5 py-3">{issue.studentName}</td>
                    <td className="px-5 py-3">{issue.bookTitle}</td>
                    <td className="px-5 py-3 text-gray-500">{issue.issueDate}</td>
                    <td className="px-5 py-3 text-gray-500">{issue.dueDate}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}