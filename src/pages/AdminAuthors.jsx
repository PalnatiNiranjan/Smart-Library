import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import { Plus, Pencil, Trash2, X } from "lucide-react";

export default function AdminAuthors() {
  const [authors, setAuthors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ authorName: "", biography: "", nationality: "" });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const fetchAuthors = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get("/authors");
      setAuthors(res.data);
    } catch (err) {
      setError(err?.message || "Failed to load authors");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuthors();
  }, []);

  const openAdd = () => {
    setEditing(null);
    setForm({ authorName: "", biography: "", nationality: "" });
    setFormError("");
    setModalOpen(true);
  };

  const openEdit = (author) => {
    setEditing(author);
    setForm({
      authorName: author.authorName,
      biography: author.biography || "",
      nationality: author.nationality || "",
    });
    setFormError("");
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      if (editing) {
        await axiosClient.put(`/authors/${editing.id}`, form);
      } else {
        await axiosClient.post("/authors", form);
      }
      setModalOpen(false);
      fetchAuthors();
    } catch (err) {
      setFormError(err?.message || "Failed to save author");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete author "${name}"?`)) return;
    try {
      await axiosClient.delete(`/authors/${id}`);
      fetchAuthors();
    } catch (err) {
      alert(err?.message || "Failed to delete author");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-gray-400">Home / Authors</p>
          <h1 className="text-lg font-semibold">Authors</h1>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-dark"
        >
          <Plus size={16} /> Add Author
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400 border-b border-gray-100">
              <th className="px-5 py-3 font-medium">Name</th>
              <th className="px-5 py-3 font-medium">Nationality</th>
              <th className="px-5 py-3 font-medium">Biography</th>
              <th className="px-5 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={4} className="px-5 py-8 text-center text-gray-400">Loading...</td></tr>
            ) : error ? (
              <tr><td colSpan={4} className="px-5 py-8 text-center text-accent-red">{error}</td></tr>
            ) : authors.length === 0 ? (
              <tr><td colSpan={4} className="px-5 py-8 text-center text-gray-400">No authors yet</td></tr>
            ) : (
              authors.map((author) => (
                <tr key={author.id} className="border-b border-gray-50 last:border-0">
                  <td className="px-5 py-3 font-medium">{author.authorName}</td>
                  <td className="px-5 py-3 text-gray-500">{author.nationality || "—"}</td>
                  <td className="px-5 py-3 text-gray-500 max-w-xs truncate">{author.biography || "—"}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3 text-gray-400">
                      <button onClick={() => openEdit(author)} className="hover:text-primary">
                        <Pencil size={16} />
                      </button>
                      <button onClick={() => handleDelete(author.id, author.authorName)} className="hover:text-accent-red">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">{editing ? "Edit Author" : "Add Author"}</h2>
              <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Author Name</label>
                <input
                  value={form.authorName}
                  onChange={(e) => setForm({ ...form, authorName: e.target.value })}
                  required
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Nationality</label>
                <input
                  value={form.nationality}
                  onChange={(e) => setForm({ ...form, nationality: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Biography</label>
                <textarea
                  value={form.biography}
                  onChange={(e) => setForm({ ...form, biography: e.target.value })}
                  rows={3}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>

              {formError && <p className="text-sm text-accent-red">{formError}</p>}

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-primary hover:bg-primary-dark text-white rounded-lg py-2.5 font-medium text-sm disabled:opacity-60"
              >
                {saving ? "Saving..." : editing ? "Save Changes" : "Add Author"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}