import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import BookCover from "./BookCover";

/**
 * BookCard
 * Renders a single book coming straight from the backend BookResponse:
 * { id, title, authorName, categoryName, imageUrl, availableCopies, ... }
 *
 * Clicking anywhere on the card (except the action buttons) opens the
 * Book Details page via onOpen. No placeholder covers — imageUrl always
 * comes from the API, rendered through the shared BookCover component.
 */
export default function BookCard({ book, onBorrow, onToggleWishlist, onOpen }) {
  const available = (book.availableCopies ?? 0) > 0;

  return (
    <motion.div
      whileHover={{ y: -6 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
      onClick={() => onOpen?.(book)}
      className="min-w-[170px] max-w-[170px] bg-white rounded-2xl shadow-sm hover:shadow-lg transition-shadow p-3 flex flex-col shrink-0 cursor-pointer"
    >
      <div className="relative">
        <BookCover src={book.imageUrl} alt={book.title} className="w-full aspect-[2/3]" zoomOnHover />
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist?.(book);
          }}
          aria-label="Add to wishlist"
          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/90 backdrop-blur flex items-center justify-center shadow-sm transition-transform duration-200 hover:scale-110 active:scale-95"
        >
          <Heart
            size={14}
            className={`transition-colors duration-200 ${
              book.wishlisted ? "fill-accent-red text-accent-red" : "text-gray-400"
            }`}
          />
        </button>
        <span
          className={`absolute bottom-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-medium ${
            available ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
          }`}
        >
          {available ? "Available" : "Issued"}
        </span>
      </div>

      <p className="text-sm font-medium leading-tight mt-3 line-clamp-2">{book.title}</p>
      <p className="text-xs text-gray-400 mt-0.5">{book.authorName}</p>
      <span className="text-[10px] text-gray-400 mt-1">{book.categoryName}</span>

      <button
        onClick={(e) => {
          e.stopPropagation();
          onBorrow?.(book);
        }}
        disabled={!available}
        className={`mt-3 w-full text-xs font-medium py-2 rounded-lg transition-colors ${
          available
            ? "bg-primary text-white hover:opacity-90"
            : "bg-gray-100 text-gray-400 cursor-not-allowed"
        }`}
      >
        {available ? "Borrow Book" : "Unavailable"}
      </button>
    </motion.div>
  );
}