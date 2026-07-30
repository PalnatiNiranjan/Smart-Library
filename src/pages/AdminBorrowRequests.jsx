import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import BookCover from "../components/BookCover";
import { Check, X } from "lucide-react";

export default function AdminBorrowRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actingId, setActingId] = useState(null);

  const fetchRequests = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axiosClient.get("/borrow-requests/pending");
      setRequests(res.data);
    } catch (err) {
      setError(err?.message || "Failed to load borrow requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleApprove = async (id) => {
    setActingId(id);
    try {
      await axiosClient.put(`/borrow-requests/${id}/approve`);
      fetchRequests();
    } catch (err) {
      alert(err?.message || "Failed to approve request");
    } finally {
      setActingId(null);
    }
  };

  const handleReject = async (id) => {
    if (!window.confirm("Reject this borrow request?")) return;
    setActingId(id);
    try {
      await axiosClient.put(`/borrow-requests/${id}/reject`);
      fetchRequests();
    } catch (err) {
      alert(err?.message || "Failed to reject request");
    } finally {
      setActingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs text-gray-400">Home / Borrow Requests</p>
        <h1 className="text-lg font-semibold">Borrow Requests</h1>
      </div>

      {error && <p className="text-sm text-accent-red">{error}</p>}

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <p className="px-5 py-8 text-center text-gray-400">Loading...</p>
        ) : requests.length === 0 ? (
          <p className="px-5 py-8 text-center text-gray-400">No pending requests</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-400 border-b border-gray-100">
                <th className="px-5 py-3 font-medium">Book</th>
                <th className="px-5 py-3 font-medium">Student</th>
                <th className="px-5 py-3 font-medium">Requested</th>
                <th className="px-5 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((req) => (
                <tr key={req.id} className="border-b border-gray-50 last:border-0">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <BookCover src={req.bookImageUrl} alt={req.bookTitle} className="w-9 h-12 rounded-md" />
                      <span className="font-medium">{req.bookTitle}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-gray-500">{req.studentName}</td>
                  <td className="px-5 py-3 text-gray-500">
                    {new Date(req.requestDate).toLocaleString()}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleApprove(req.id)}
                        disabled={actingId === req.id}
                        className="flex items-center gap-1 bg-primary hover:bg-primary-dark text-white text-xs font-medium px-3 py-1.5 rounded-lg disabled:opacity-60"
                      >
                        <Check size={14} /> Approve
                      </button>
                      <button
                        onClick={() => handleReject(req.id)}
                        disabled={actingId === req.id}
                        className="flex items-center gap-1 border border-gray-200 hover:border-accent-red hover:text-accent-red text-gray-500 text-xs font-medium px-3 py-1.5 rounded-lg disabled:opacity-60"
                      >
                        <X size={14} /> Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}