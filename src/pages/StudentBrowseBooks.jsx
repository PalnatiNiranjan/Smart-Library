import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import { Search } from "lucide-react";
import BookCover from "../components/BookCover";

export default function StudentBrowseBooks() {
  const navigate = useNavigate();
  const [books, setBooks] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBooks = async () => {
    setLoading(true);
    setError("");
    try {
      const endpoint = search.trim()
        ? `/books/search/title?title=${encodeURIComponent(search)}&page=${page}&size=12`
        : `/books?page=${page}&size=12&sortBy=title&direction=asc`;
      const res = await axiosClient.get(endpoint);
      setBooks(res.data.content);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      setError(err?.message || "Failed to load books");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(0);
    fetchBooks();
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs text-gray-400">Home / Browse Books</p>
        <h1 className="text-lg font-semibold">Browse Books</h1>
      </div>

      <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 bg-white rounded-lg border border-gray-200 px-3 py-2 w-full max-w-sm">
        <Search size={16} className="text-gray-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title..."
          className="flex-1 outline-none text-sm"
        />
      </form>

      {error && <p className="text-sm text-accent-red">{error}</p>}

      {loading ? (
        <p className="text-gray-400">Loading...</p>
      ) : books.length === 0 ? (
        <p className="text-gray-400">No books found</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {books.map((book) => (
            <div
              key={book.id}
              onClick={() => navigate(`/dashboard/books/${book.id}`)}
              className="bg-white rounded-2xl shadow-sm p-3 flex flex-col cursor-pointer hover:shadow-md transition-shadow"
            >
              <BookCover src={book.imageUrl} alt={book.title} className="w-full aspect-[2/3] mb-2" />
              <p className="text-sm font-medium leading-tight line-clamp-2">{book.title}</p>
              <p className="text-xs text-gray-400 mt-1">{book.authorName}</p>
              <span
                className={`mt-2 self-start px-2 py-0.5 rounded-full text-[10px] font-medium ${
                  book.availableCopies > 0
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {book.availableCopies > 0 ? "Available" : "Issued"}
              </span>
            </div>
          ))}
        </div>
      )}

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
    </div>
  );
}