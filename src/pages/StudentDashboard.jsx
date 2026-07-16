import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import StatCard from "../components/StatCard";
import { BookOpen, Clock, DollarSign, CalendarClock } from "lucide-react";

export default function StudentDashboard() {
  const [history, setHistory] = useState([]);
  const [fines, setFines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
  }, []);

  if (loading) return <p className="text-gray-400">Loading...</p>;
  if (error) return <p className="text-accent-red">{error}</p>;

  const activeIssues = history.filter((i) => i.issueStatus === "ISSUED");
  const overdueCount = activeIssues.filter((i) => new Date(i.dueDate) < new Date()).length;
  const totalUnpaid = fines
    .filter((f) => f.fineStatus === "UNPAID")
    .reduce((sum, f) => sum + Number(f.fineAmount || 0), 0);
  const nextDue = activeIssues
    .slice()
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))[0];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={BookOpen} label="Borrowed Books" value={activeIssues.length} color="bg-primary" />
        <StatCard icon={CalendarClock} label="Overdue" value={overdueCount} color="bg-accent-red" />
        <StatCard icon={Clock} label="Next Due" value={nextDue ? nextDue.dueDate : "—"} color="bg-accent-yellow" />
        <StatCard icon={DollarSign} label="Unpaid Fines" value={`₹${totalUnpaid.toFixed(2)}`} color="bg-accent-blue" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <h2 className="text-sm font-semibold mb-4">Currently Borrowed</h2>
          {activeIssues.length === 0 ? (
            <p className="text-sm text-gray-400">You have no books checked out right now.</p>
          ) : (
            <div className="space-y-3">
              {activeIssues.map((issue) => {
                const overdue = new Date(issue.dueDate) < new Date();
                return (
                  <div key={issue.id} className="flex items-center justify-between text-sm border-b border-gray-50 pb-2 last:border-0">
                    <div>
                      <p className="font-medium">{issue.bookTitle}</p>
                      <p className="text-gray-400 text-xs">Due {issue.dueDate}</p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${overdue ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
                      {overdue ? "Overdue" : "On Time"}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-5">
          <h2 className="text-sm font-semibold mb-4">Recent Activity</h2>
          {history.length === 0 ? (
            <p className="text-sm text-gray-400">No borrowing history yet.</p>
          ) : (
            <div className="space-y-3">
              {history.slice(0, 6).map((issue) => (
                <div key={issue.id} className="flex items-center justify-between text-sm border-b border-gray-50 pb-2 last:border-0">
                  <div>
                    <p className="font-medium">{issue.bookTitle}</p>
                    <p className="text-gray-400 text-xs">
                      {issue.issueStatus === "RETURNED" ? `Returned ${issue.returnDate}` : `Borrowed ${issue.issueDate}`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}