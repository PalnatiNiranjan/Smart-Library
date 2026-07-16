import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";

export default function StudentMyBooks() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    axiosClient
      .get("/issues/my-history")
      .then((res) => setHistory(res.data))
      .catch((err) => setError(err?.message || "Failed to load your books"))
      .finally(() => setLoading(false));
  }, []);

  const activeIssues = history.filter((i) => i.issueStatus === "ISSUED");

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs text-gray-400">Home / My Books</p>
        <h1 className="text-lg font-semibold">My Books</h1>
      </div>

      {loading ? (
        <p className="text-gray-400">Loading...</p>
      ) : error ? (
        <p className="text-accent-red">{error}</p>
      ) : activeIssues.length === 0 ? (
        <p className="text-gray-400">You have no books checked out right now.</p>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-400 border-b border-gray-100">
                <th className="px-5 py-3 font-medium">Book</th>
                <th className="px-5 py-3 font-medium">Issue Date</th>
                <th className="px-5 py-3 font-medium">Due Date</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {activeIssues.map((issue) => {
                const overdue = new Date(issue.dueDate) < new Date();
                return (
                  <tr key={issue.id} className="border-b border-gray-50 last:border-0">
                    <td className="px-5 py-3 font-medium">{issue.bookTitle}</td>
                    <td className="px-5 py-3 text-gray-500">{issue.issueDate}</td>
                    <td className="px-5 py-3 text-gray-500">{issue.dueDate}</td>
                    <td className="px-5 py-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${overdue ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
                        {overdue ? "Overdue" : "On Time"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}