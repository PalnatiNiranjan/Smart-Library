import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import { Plus, Pencil, Trash2, Search, X } from "lucide-react";

const emptyForm = {
  title: "",
  isbn: "",
  authorId: "",
  categoryId: "",
  publisher: "",
  description: "",
  language: "",
  edition: "",
  publicationYear: "",
  totalCopies: "",
  shelfLocation: "",
  imageUrl: "",
};

export default function AdminBooks() {
  const [books, setBooks] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [authors, setAuthors] = useState([]);
  const [categories, setCategories] = useState([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const fetchBooks = async () => {
    setLoading(true);
    setError("");
    try {
      const endpoint = search.trim()
        ? `/books/search/title?title=${encodeURIComponent(search)}&page=${page}&size=10`
        : `/books?page=${page}&size=10&sortBy=title&direction=asc`;
      const res = await axiosClient.get(endpoint);
      setBooks(res.data.content);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      setError(err?.message || "Failed to load books");
    } finally {
      setLoading(false);
    }
  };

  const fetchDropdownData = async () => {
    try {
      const [authorsRes, categoriesRes] = await Promise.all([
        axiosClient.get("/authors"),
        axiosClient.get("/categories"),
      ]);
      setAuthors(authorsRes.data);
      setCategories(categoriesRes.data);
    } catch (err) {
      console.error("Failed to load authors/categories", err);
    }
  };

  useEffect(() => {
    fetchDropdownData();
  }, []);

  useEffect(() => {
    fetchBooks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(0);
    fetchBooks();
  };

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormError("");
    setModalOpen(true);
  };

  const openEdit = (book) => {
    setEditing(book);
    setForm({
      title: book.title,
      isbn: book.isbn,
      authorId: book.authorId ?? "",
      categoryId: book.categoryId ?? "",
      publisher: book.publisher || "",
      description: book.description || "",
      language: book.language || "",
      edition: book.edition || "",
      publicationYear: book.publicationYear || "",
      totalCopies: book.totalCopies ?? "",
      shelfLocation: book.shelfLocation || "",
      imageUrl: book.imageUrl || "",
    });
    setFormError("");
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      const payload = {
        ...form,
        authorId: Number(form.authorId),
        categoryId: Number(form.categoryId),
        publicationYear: Number(form.publicationYear),
        totalCopies: Number(form.totalCopies),
      };
      if (editing) {
        await axiosClient.put(`/books/${editing.id}`, payload);
      } else {
        await axiosClient.post("/books", payload);
      }
      setModalOpen(false);
      fetchBooks();
    } catch (err) {
      setFormError(err?.message || "Failed to save book");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    try {
      await axiosClient.delete(`/books/${id}`);
      fetchBooks();
    } catch (err) {
      alert(err?.message || "Failed to delete book");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-gray-400">Home / Books</p>
          <h1 className="text-lg font-semibold">Books</h1>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-dark"
        >
          <Plus size={16} /> Add Book
        </button>
      </div>

      <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 bg-white rounded-lg border border-gray-200 px-3 py-2 w-full max-w-sm">
        <Search size={16} className="text-gray-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search books..."
          className="flex-1 outline-none text-sm"
        />
      </form>

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400 border-b border-gray-100">
              <th className="px-5 py-3 font-medium">Book</th>
              <th className="px-5 py-3 font-medium">Author</th>
              <th className="px-5 py-3 font-medium">Category</th>
              <th className="px-5 py-3 font-medium">Copies</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="px-5 py-8 text-center text-gray-400">Loading...</td></tr>
            ) : error ? (
              <tr><td colSpan={6} className="px-5 py-8 text-center text-accent-red">{error}</td></tr>
            ) : books.length === 0 ? (
              <tr><td colSpan={6} className="px-5 py-8 text-center text-gray-400">No books found</td></tr>
            ) : (
              books.map((book) => (
                <tr key={book.id} className="border-b border-gray-50 last:border-0">
                  <td className="px-5 py-3 flex items-center gap-3">
                    <img
                      src={book.imageUrl || "https://placehold.co/40x56?text=No+Cover"}
                      alt={book.title}
                      className="w-10 h-14 object-cover rounded"
                      onError={(e) => (e.target.src = "https://placehold.co/40x56?text=No+Cover")}
                    />
                    <span className="font-medium">{book.title}</span>
                  </td>
                  <td className="px-5 py-3 text-gray-500">{book.authorName}</td>
                  <td className="px-5 py-3 text-gray-500">{book.categoryName}</td>
                  <td className="px-5 py-3 text-gray-500">{book.availableCopies}/{book.totalCopies}</td>
                  <td className="px-5 py-3">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        book.availableCopies > 0
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {book.availableCopies > 0 ? "Available" : "Issued"}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3 text-gray-400">
                      <button onClick={() => openEdit(book)} className="hover:text-primary">
                        <Pencil size={16} />
                      </button>
                      <button onClick={() => handleDelete(book.id, book.title)} className="hover:text-accent-red">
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

      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i}
              onClick={() => setPage(i)}
              className={`w-8 h-8 rounded-lg text-sm ${
                page === i ? "bg-primary text-white" : "bg-white text-gray-500 border border-gray-200"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">{editing ? "Edit Book" : "Add Book"}</h2>
              <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1">Title</label>
                  <input
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    required
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">ISBN</label>
                  <input
                    value={form.isbn}
                    onChange={(e) => setForm({ ...form, isbn: e.target.value })}
                    required
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Publisher</label>
                  <input
                    value={form.publisher}
                    onChange={(e) => setForm({ ...form, publisher: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Author</label>
                  <select
                    value={form.authorId}
                    onChange={(e) => setForm({ ...form, authorId: e.target.value })}
                    required
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  >
                    <option value="">Select author</option>
                    {authors.map((a) => (
                      <option key={a.id} value={a.id}>{a.authorName}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Category</label>
                  <select
                    value={form.categoryId}
                    onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                    required
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  >
                    <option value="">Select category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.categoryName}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Language</label>
                  <input
                    value={form.language}
                    onChange={(e) => setForm({ ...form, language: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Edition</label>
                  <input
                    value={form.edition}
                    onChange={(e) => setForm({ ...form, edition: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Publication Year</label>
                  <input
                    type="number"
                    value={form.publicationYear}
                    onChange={(e) => setForm({ ...form, publicationYear: e.target.value })}
                    required
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Total Copies</label>
                  <input
                    type="number"
                    value={form.totalCopies}
                    onChange={(e) => setForm({ ...form, totalCopies: e.target.value })}
                    required
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Shelf Location</label>
                  <input
                    value={form.shelfLocation}
                    onChange={(e) => setForm({ ...form, shelfLocation: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1">Cover Image URL</label>
                  <input
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    placeholder="https://covers.openlibrary.org/b/isbn/.../-L.jpg"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1">Description</label>
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    rows={3}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>
              </div>

              {formError && <p className="text-sm text-accent-red">{formError}</p>}

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-primary hover:bg-primary-dark text-white rounded-lg py-2.5 font-medium text-sm disabled:opacity-60"
              >
                {saving ? "Saving..." : editing ? "Save Changes" : "Add Book"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}