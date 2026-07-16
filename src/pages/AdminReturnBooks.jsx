import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import { Search } from "lucide-react";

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
    <div className="space-y-6">
      <div>
        <p className="text-xs text-gray-400">Home / Return Books</p>
        <h1 className="text-lg font-semibold">Return Book</h1>
      </div>

      <div className="flex items-center gap-2 bg-white rounded-lg border border-gray-200 px-3 py-2 w-full max-w-sm">
        <Search size={16} className="text-gray-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by student or book..."
          className="flex-1 outline-none text-sm"
        />
      </div>

      {error && <p className="text-sm text-accent-red">{error}</p>}
      {result && (
        <div className="bg-green-50 border border-green-200 text-green-700 rounded-lg px-4 py-3 text-sm">
          Book returned successfully.
          {result.issueStatus === "RETURNED" && result.dueDate && isOverdue(result.dueDate) && (
            <span> This return was late — a fine may have been applied. Check the Fines page for details.</span>
          )}
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400 border-b border-gray-100">
              <th className="px-5 py-3 font-medium">Student</th>
              <th className="px-5 py-3 font-medium">Book</th>
              <th className="px-5 py-3 font-medium">Issue Date</th>
              <th className="px-5 py-3 font-medium">Due Date</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="px-5 py-8 text-center text-gray-400">Loading...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={6} className="px-5 py-8 text-center text-gray-400">No active issues found</td></tr>
            ) : (
              filtered.map((issue) => {
                const overdue = isOverdue(issue.dueDate);
                return (
                  <tr key={issue.id} className="border-b border-gray-50 last:border-0">
                    <td className="px-5 py-3 font-medium">{issue.studentName}</td>
                    <td className="px-5 py-3">{issue.bookTitle}</td>
                    <td className="px-5 py-3 text-gray-500">{issue.issueDate}</td>
                    <td className="px-5 py-3 text-gray-500">{issue.dueDate}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                          overdue ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"
                        }`}
                      >
                        {overdue ? "Overdue" : "On Time"}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <button
                        onClick={() => handleReturn(issue)}
                        disabled={returningId === issue.id}
                        className="bg-primary hover:bg-primary-dark text-white text-xs font-medium px-3 py-1.5 rounded-lg disabled:opacity-60"
                      >
                        {returningId === issue.id ? "Returning..." : "Return"}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}