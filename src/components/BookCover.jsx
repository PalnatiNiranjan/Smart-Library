import { useState } from "react";
import { BookOpen } from "lucide-react";

/**
 * BookCover
 * Single source of truth for rendering a book's cover anywhere in the
 * student app (Recently Added, Browse, Book Details, Recommended,
 * Search Results, Category pages).
 *
 * - Always renders book.imageUrl from the backend — nothing hardcoded.
 * - Lazy loads via the native `loading="lazy"` attribute.
 * - Fades in smoothly once the image has actually loaded.
 * - Falls back to a modern inline placeholder (no external request,
 *   so it can never itself fail to load) if imageUrl is missing or 404s.
 */
export default function BookCover({ src, alt, className = "", zoomOnHover = false }) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  const showPlaceholder = !src || errored;

  return (
    <div className={`relative overflow-hidden rounded-xl bg-gray-100 ${className}`}>
      {!showPlaceholder && (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => setErrored(true)}
          className={`w-full h-full object-cover transition-all duration-500 ease-out ${
            loaded ? "opacity-100" : "opacity-0"
          } ${zoomOnHover ? "hover:scale-105" : ""}`}
        />
      )}

      {/* Skeleton shimmer while the real image is still loading */}
      {!showPlaceholder && !loaded && (
        <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-gray-100 to-gray-200" />
      )}

      {/* Placeholder — shown when there's no URL, or it failed to load */}
      {showPlaceholder && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-gray-50 to-gray-150 border border-gray-100">
          <BookOpen size={22} className="text-gray-300" />
          <span className="text-[10px] text-gray-300 font-medium px-2 text-center leading-tight">
            No Cover
          </span>
        </div>
      )}
    </div>
  );
}