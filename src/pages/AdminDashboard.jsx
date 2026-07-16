import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import StatCard from "../components/StatCard";
import { BookOpen, Users, ArrowLeftRight, DollarSign } from "lucide-react";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from "recharts";

const PIE_COLORS = ["#1F4D3A", "#3B82F6", "#F5B301", "#EF4444", "#2E6B50", "#A855F7", "#EC4899", "#14B8A6"];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [categoryData, setCategoryData] = useState([]);
  const [recentIssues, setRecentIssues] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    axiosClient
      .get("/dashboard")
      .then((res) => setStats(res.data))
      .catch((err) => setError(err?.message || "Failed to load dashboard"));

    // Build "books by category" from categories + books list
    Promise.all([
      axiosClient.get("/categories"),
      axiosClient.get("/books?page=0&size=1000"),
    ])
      .then(([categoriesRes, booksRes]) => {
        const categories = categoriesRes.data;
        const books = booksRes.data.content;
        const counts = categories.map((cat) => ({
          name: cat.categoryName,
          value: books.filter((b) => b.categoryName === cat.categoryName).length,
        })).filter((c) => c.value > 0);
        setCategoryData(counts);
      })
      .catch((err) => console.error("Failed to build category chart", err));

    axiosClient
      .get("/reports/issued-books")
      .then((res) => setRecentIssues(res.data.slice(0, 6)))
      .catch((err) => console.error("Failed to load recent issues", err));
  }, []);

  if (error) return <p className="text-accent-red">{error}</p>;
  if (!stats) return <p className="text-gray-400">Loading...</p>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={BookOpen} label="Total Books" value={stats.totalBooks} color="bg-accent-blue" />
        <StatCard icon={Users} label="Total Students" value={stats.totalStudents} color="bg-primary" />
        <StatCard icon={ArrowLeftRight} label="Issued Books" value={stats.totalIssuedBooks} color="bg-accent-yellow" />
        <StatCard icon={DollarSign} label="Fine Collected" value={`₹${stats.totalFineCollected}`} color="bg-accent-red" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Books by Category pie chart */}
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <h2 className="text-sm font-semibold mb-4">Books by Category</h2>
          {categoryData.length === 0 ? (
            <p className="text-sm text-gray-400">No category data yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={({ name, value }) => `${name} (${value})`}
                >
                  {categoryData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Currently Issued books bar chart */}
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <h2 className="text-sm font-semibold mb-4">Currently Issued Books</h2>
          {recentIssues.length === 0 ? (
            <p className="text-sm text-gray-400">No issued books yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={recentIssues.map((i) => ({ name: i.bookTitle, count: 1 }))}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-15} textAnchor="end" height={50} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#1F4D3A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Recent activity list */}
      <div className="bg-white rounded-2xl shadow-sm p-5">
        <h2 className="text-sm font-semibold mb-4">Recent Issued Books</h2>
        <div className="space-y-3">
          {recentIssues.length === 0 ? (
            <p className="text-sm text-gray-400">No recent activity</p>
          ) : (
            recentIssues.map((issue) => (
              <div key={issue.id} className="flex items-center justify-between text-sm border-b border-gray-50 pb-2 last:border-0">
                <div>
                  <p className="font-medium">{issue.bookTitle}</p>
                  <p className="text-gray-400 text-xs">{issue.studentName}</p>
                </div>
                <p className="text-gray-400 text-xs">{issue.issueDate}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}