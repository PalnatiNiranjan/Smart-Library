import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import { Search } from "lucide-react";

export default function AdminFines() {
  const [fines, setFines] = useState([]);
  const [filter, setFilter] = useState("all"); // all | unpaid | paid
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [payingId, setPayingId] = useState(null);

  const fetchFines = async () => {
    setLoading(true);
    setError("");
    try {
      const endpoint = filter === "unpaid" ? "/fines/unpaid" : "/fines";
      const res = await axiosClient.get(endpoint);
      setFines(res.data);
    } catch (err) {
      setError(err?.message || "Failed to load fines");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFines();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const filtered = fines
    .filter((f) => (filter === "paid" ? f.fineStatus === "PAID" : true))
    .filter((f) =>
      `${f.studentName || ""} ${f.bookTitle || ""}`.toLowerCase().includes(search.toLowerCase())
    );

  const handlePay = async (fine) => {
    if (!window.confirm(`Mark fine of ₹${fine.fineAmount} as paid?`)) return;
    setPayingId(fine.id);
    try {
      await axiosClient.put(`/fines/${fine.id}/pay`);
      fetchFines();
    } catch (err) {
      alert(err?.message || "Failed to mark fine as paid");
    } finally {
      setPayingId(null);
    }
  };

  const totalUnpaid = fines
    .filter((f) => f.fineStatus === "UNPAID")
    .reduce((sum, f) => sum + Number(f.fineAmount || 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs text-gray-400">Home / Fines</p>
        <h1 className="text-lg font-semibold">Fines</h1>
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-sm max-w-xs">
        <p className="text-2xl font-bold text-accent-red">₹{totalUnpaid.toFixed(2)}</p>
        <p className="text-gray-400 text-sm">Total Unpaid</p>
      </div>

      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2 bg-white rounded-lg border border-gray-200 px-3 py-2 w-full max-w-sm">
          <Search size={16} className="text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student or book..."
            className="flex-1 outline-none text-sm"
          />
        </div>

        <div className="flex gap-2">
          {["all", "unpaid", "paid"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize ${
                filter === f ? "bg-primary text-white" : "bg-white text-gray-500 border border-gray-200"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="text-sm text-accent-red">{error}</p>}

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400 border-b border-gray-100">
              <th className="px-5 py-3 font-medium">Student</th>
              <th className="px-5 py-3 font-medium">Book</th>
              <th className="px-5 py-3 font-medium">Amount</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium">Payment Date</th>
              <th className="px-5 py-3 font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="px-5 py-8 text-center text-gray-400">Loading...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={6} className="px-5 py-8 text-center text-gray-400">No fines found</td></tr>
            ) : (
              filtered.map((fine) => (
                <tr key={fine.id} className="border-b border-gray-50 last:border-0">
                  <td className="px-5 py-3 font-medium">{fine.studentName || "—"}</td>
                  <td className="px-5 py-3">{fine.bookTitle || "—"}</td>
                  <td className="px-5 py-3">₹{fine.fineAmount}</td>
                  <td className="px-5 py-3">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        fine.fineStatus === "PAID"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {fine.fineStatus}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-gray-500">{fine.paymentDate || "—"}</td>
                  <td className="px-5 py-3">
                    {fine.fineStatus === "UNPAID" && (
                      <button
                        onClick={() => handlePay(fine)}
                        disabled={payingId === fine.id}
                        className="bg-primary hover:bg-primary-dark text-white text-xs font-medium px-3 py-1.5 rounded-lg disabled:opacity-60"
                      >
                        {payingId === fine.id ? "Processing..." : "Mark Paid"}
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}