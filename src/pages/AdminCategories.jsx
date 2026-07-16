import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import { Plus, Pencil, Trash2, X } from "lucide-react";

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null); // null = adding, object = editing
  const [form, setForm] = useState({ categoryName: "", description: "" });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get("/categories");
      setCategories(res.data);
    } catch (err) {
      setError(err?.message || "Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openAdd = () => {
    setEditing(null);
    setForm({ categoryName: "", description: "" });
    setFormError("");
    setModalOpen(true);
  };

  const openEdit = (category) => {
    setEditing(category);
    setForm({ categoryName: category.categoryName, description: category.description || "" });
    setFormError("");
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      if (editing) {
        await axiosClient.put(`/categories/${editing.id}`, form);
      } else {
        await axiosClient.post("/categories", form);
      }
      setModalOpen(false);
      fetchCategories();
    } catch (err) {
      setFormError(err?.message || "Failed to save category");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete category "${name}"?`)) return;
    try {
      await axiosClient.delete(`/categories/${id}`);
      fetchCategories();
    } catch (err) {
      alert(err?.message || "Failed to delete category");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-gray-400">Home / Categories</p>
          <h1 className="text-lg font-semibold">Categories</h1>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-dark"
        >
          <Plus size={16} /> Add Category
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400 border-b border-gray-100">
              <th className="px-5 py-3 font-medium">Name</th>
              <th className="px-5 py-3 font-medium">Description</th>
              <th className="px-5 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={3} className="px-5 py-8 text-center text-gray-400">Loading...</td></tr>
            ) : error ? (
              <tr><td colSpan={3} className="px-5 py-8 text-center text-accent-red">{error}</td></tr>
            ) : categories.length === 0 ? (
              <tr><td colSpan={3} className="px-5 py-8 text-center text-gray-400">No categories yet</td></tr>
            ) : (
              categories.map((cat) => (
                <tr key={cat.id} className="border-b border-gray-50 last:border-0">
                  <td className="px-5 py-3 font-medium">{cat.categoryName}</td>
                  <td className="px-5 py-3 text-gray-500">{cat.description || "—"}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3 text-gray-400">
                      <button onClick={() => openEdit(cat)} className="hover:text-primary">
                        <Pencil size={16} />
                      </button>
                      <button onClick={() => handleDelete(cat.id, cat.categoryName)} className="hover:text-accent-red">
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
              <h2 className="text-lg font-semibold">{editing ? "Edit Category" : "Add Category"}</h2>
              <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Category Name</label>
                <input
                  value={form.categoryName}
                  onChange={(e) => setForm({ ...form, categoryName: e.target.value })}
                  required
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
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
                {saving ? "Saving..." : editing ? "Save Changes" : "Add Category"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
