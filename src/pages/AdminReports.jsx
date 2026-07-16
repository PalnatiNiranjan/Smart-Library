import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";

const TABS = [
  { key: "books", label: "Books", endpoint: "/reports/books", paginated: true },
  { key: "students", label: "Students", endpoint: "/reports/students" },
  { key: "issued-books", label: "Issued Books", endpoint: "/reports/issued-books" },
  { key: "returned-books", label: "Returned Books", endpoint: "/reports/returned-books" },
  { key: "overdue-books", label: "Overdue Books", endpoint: "/reports/overdue-books" },
  { key: "fines", label: "Fines", endpoint: "/reports/fines" },
];

export default function AdminReports() {
  const [activeTab, setActiveTab] = useState("books");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const currentTab = TABS.find((t) => t.key === activeTab);

  const fetchReport = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axiosClient.get(currentTab.endpoint);
      const data = currentTab.paginated ? res.data.content : res.data;
      setRows(data);
    } catch (err) {
      setError(err?.message || "Failed to load report");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const renderTable = () => {
    if (loading) return <p className="text-center text-gray-400 py-8">Loading...</p>;
    if (error) return <p className="text-center text-accent-red py-8">{error}</p>;
    if (rows.length === 0) return <p className="text-center text-gray-400 py-8">No data found</p>;

    switch (activeTab) {
      case "books":
        return (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-400 border-b border-gray-100">
                <th className="px-5 py-3 font-medium">Title</th>
                <th className="px-5 py-3 font-medium">Author</th>
                <th className="px-5 py-3 font-medium">Category</th>
                <th className="px-5 py-3 font-medium">Total Copies</th>
                <th className="px-5 py-3 font-medium">Available</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((b) => (
                <tr key={b.id} className="border-b border-gray-50 last:border-0">
                  <td className="px-5 py-3 font-medium">{b.title}</td>
                  <td className="px-5 py-3 text-gray-500">{b.authorName}</td>
                  <td className="px-5 py-3 text-gray-500">{b.categoryName}</td>
                  <td className="px-5 py-3 text-gray-500">{b.totalCopies}</td>
                  <td className="px-5 py-3 text-gray-500">{b.availableCopies}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );

      case "students":
        return (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-400 border-b border-gray-100">
                <th className="px-5 py-3 font-medium">Student ID</th>
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Department</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.id} className="border-b border-gray-50 last:border-0">
                  <td className="px-5 py-3 font-medium">{s.studentId}</td>
                  <td className="px-5 py-3">{s.firstName} {s.lastName}</td>
                  <td className="px-5 py-3 text-gray-500">{s.email}</td>
                  <td className="px-5 py-3 text-gray-500">{s.department || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );

      case "issued-books":
      case "returned-books":
      case "overdue-books":
        return (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-400 border-b border-gray-100">
                <th className="px-5 py-3 font-medium">Student</th>
                <th className="px-5 py-3 font-medium">Book</th>
                <th className="px-5 py-3 font-medium">Issue Date</th>
                <th className="px-5 py-3 font-medium">Due Date</th>
                {activeTab === "returned-books" && <th className="px-5 py-3 font-medium">Return Date</th>}
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((i) => (
                <tr key={i.id} className="border-b border-gray-50 last:border-0">
                  <td className="px-5 py-3 font-medium">{i.studentName}</td>
                  <td className="px-5 py-3">{i.bookTitle}</td>
                  <td className="px-5 py-3 text-gray-500">{i.issueDate}</td>
                  <td className="px-5 py-3 text-gray-500">{i.dueDate}</td>
                  {activeTab === "returned-books" && (
                    <td className="px-5 py-3 text-gray-500">{i.returnDate || "—"}</td>
                  )}
                  <td className="px-5 py-3">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        i.issueStatus === "RETURNED"
                          ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {i.issueStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        );

      case "fines":
        return (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-400 border-b border-gray-100">
                <th className="px-5 py-3 font-medium">Student</th>
                <th className="px-5 py-3 font-medium">Book</th>
                <th className="px-5 py-3 font-medium">Amount</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Payment Date</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((f) => (
                <tr key={f.id} className="border-b border-gray-50 last:border-0">
                  <td className="px-5 py-3 font-medium">{f.studentName || "—"}</td>
                  <td className="px-5 py-3">{f.bookTitle || "—"}</td>
                  <td className="px-5 py-3">₹{f.fineAmount}</td>
                  <td className="px-5 py-3">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        f.fineStatus === "PAID"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {f.fineStatus}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-gray-500">{f.paymentDate || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs text-gray-400">Home / Reports</p>
        <h1 className="text-lg font-semibold">Reports</h1>
      </div>

      <div className="flex gap-2 flex-wrap">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
              activeTab === tab.key
                ? "bg-primary text-white"
                : "bg-white text-gray-500 border border-gray-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {renderTable()}
      </div>
    </div>
  );
}