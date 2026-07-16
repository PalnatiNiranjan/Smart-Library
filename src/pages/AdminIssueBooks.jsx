import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import { Search } from "lucide-react";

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

  const selectedStudent = students.find((s) => s.id === Number(selectedStudentId));
  const selectedBook = books.find((b) => b.id === Number(selectedBookId));

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs text-gray-400">Home / Issue Books</p>
        <h1 className="text-lg font-semibold">Issue Book</h1>
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-6 max-w-2xl">
        <form onSubmit={handleIssue} className="space-y-5">
          {/* Student picker */}
          <div>
            <label className="block text-sm font-medium mb-1">Select Student</label>
            {selectedStudent ? (
              <div className="flex items-center justify-between border border-gray-200 rounded-lg px-3 py-2">
                <span className="text-sm">{selectedStudent.firstName} {selectedStudent.lastName} ({selectedStudent.studentId})</span>
                <button type="button" onClick={() => setSelectedStudentId("")} className="text-xs text-primary">
                  Change
                </button>
              </div>
            ) : (
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="flex items-center gap-2 px-3 py-2 border-b border-gray-100">
                  <Search size={14} className="text-gray-400" />
                  <input
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    placeholder="Search by name or student ID..."
                    className="flex-1 outline-none text-sm"
                  />
                </div>
                <div className="max-h-40 overflow-y-auto">
                  {filteredStudents.length === 0 ? (
                    <p className="text-xs text-gray-400 px-3 py-2">No students found</p>
                  ) : (
                    filteredStudents.slice(0, 8).map((s) => (
                      <button
                        type="button"
                        key={s.id}
                        onClick={() => setSelectedStudentId(String(s.id))}
                        className="w-full text-left px-3 py-2 text-sm hover:bg-cream"
                      >
                        {s.firstName} {s.lastName} <span className="text-gray-400">({s.studentId})</span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Book picker */}
          <div>
            <label className="block text-sm font-medium mb-1">Select Book</label>
            {selectedBook ? (
              <div className="flex items-center justify-between border border-gray-200 rounded-lg px-3 py-2">
                <span className="text-sm">{selectedBook.title} — {selectedBook.authorName} ({selectedBook.availableCopies} available)</span>
                <button type="button" onClick={() => setSelectedBookId("")} className="text-xs text-primary">
                  Change
                </button>
              </div>
            ) : (
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="flex items-center gap-2 px-3 py-2 border-b border-gray-100">
                  <Search size={14} className="text-gray-400" />
                  <input
                    value={bookSearch}
                    onChange={(e) => setBookSearch(e.target.value)}
                    placeholder="Search by title or author..."
                    className="flex-1 outline-none text-sm"
                  />
                </div>
                <div className="max-h-40 overflow-y-auto">
                  {filteredBooks.length === 0 ? (
                    <p className="text-xs text-gray-400 px-3 py-2">No available books found</p>
                  ) : (
                    filteredBooks.slice(0, 8).map((b) => (
                      <button
                        type="button"
                        key={b.id}
                        onClick={() => setSelectedBookId(String(b.id))}
                        className="w-full text-left px-3 py-2 text-sm hover:bg-cream"
                      >
                        {b.title} <span className="text-gray-400">— {b.authorName} ({b.availableCopies} available)</span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm text-gray-500">
            <div>
              <p className="font-medium text-gray-700">Issue Date</p>
              <p>{new Date().toLocaleDateString()}</p>
            </div>
            <div>
              <p className="font-medium text-gray-700">Due Date (14-day loan)</p>
              <p>{new Date(Date.now() + 14 * 86400000).toLocaleDateString()}</p>
            </div>
          </div>

          {error && <p className="text-sm text-accent-red">{error}</p>}
          {success && <p className="text-sm text-green-600">{success}</p>}

          <button
            type="submit"
            disabled={issuing}
            className="w-full bg-primary hover:bg-primary-dark text-white rounded-lg py-2.5 font-medium text-sm disabled:opacity-60"
          >
            {issuing ? "Issuing..." : "Issue Book"}
          </button>
        </form>
      </div>

      {/* Active issues list for context */}
      <div>
        <h2 className="text-sm font-semibold text-gray-700 mb-3">Currently Issued Books</h2>
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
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
                  <tr key={issue.id} className="border-b border-gray-50 last:border-0">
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
    </div>
  );
}