import { useState } from "react";

/**
 * BookCover
 * Single source of truth for rendering a book's cover anywhere in the
 * student app (Recently Added, Browse, Book Details, Recommended,
 * Search Results, Category pages).
 *
 * - Always renders book.imageUrl from the backend — nothing hardcoded.
 * - Lazy loads via the native `loading="lazy"` attribute.
 * - Fades in smoothly once the image has actually loaded.
 * - Falls back to a CSS-built "premium hardcover" look (gradient cover,
 *   embossed frame, foil-style spine) if imageUrl is missing or 404s —
 *   no external asset to host, so the fallback itself can never fail.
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
          className={`w-full h-full object-cover transition-transform duration-500 ease-out ${
            loaded ? "opacity-100" : "opacity-0"
          } ${zoomOnHover ? "hover:scale-105" : ""}`}
          style={{ transitionProperty: "opacity, transform" }}
        />
      )}

      {/* Skeleton shimmer while the real image is still loading */}
      {!showPlaceholder && !loaded && (
        <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-gray-100 to-gray-200" />
      )}

      {/* Premium hardcover fallback — shown when there's no URL, or it failed
          to load. Built entirely from CSS layers (gradient cover, spine
          sliver, embossed frame, foil rule) so it reads as a book object
          rather than an empty box, and never itself depends on a network
          request that could fail. */}
      {showPlaceholder && (
        <div
          className={`absolute inset-0 ${zoomOnHover ? "transition-transform duration-500 ease-out hover:scale-105" : ""}`}
          style={{
            background: "linear-gradient(135deg, #2b3a4d 0%, #14202e 100%)",
          }}
        >
          {/* spine sliver */}
          <div
            className="absolute left-0 top-0 bottom-0"
            style={{ width: "10%", background: "linear-gradient(180deg, #0e1620, #060a0f)" }}
          />
          {/* glossy light sweep */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(115deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 30%, rgba(255,255,255,0) 70%, rgba(0,0,0,0.18) 100%)",
            }}
          />
          {/* embossed frame */}
          <div
            className="absolute rounded-[2px]"
            style={{ inset: "12%", left: "16%", border: "1px solid rgba(201,162,39,0.35)" }}
          />
          {/* centered content: icon + title text as the "cover title" */}
          <div className="absolute inset-0 flex flex-col items-center justify-center px-3 text-center" style={{ left: "6%" }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" className="mb-2 opacity-80">
              <path
                d="M4 4.5A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6.5A2.5 2.5 0 0 0 4 22.5V4.5Z"
                stroke="#c9a227"
                strokeWidth="1.4"
              />
              <path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20" stroke="#c9a227" strokeWidth="1.4" />
            </svg>
            <span
              className="text-[10px] font-medium leading-tight line-clamp-3"
              style={{ color: "#c9a227" }}
            >
              {alt || "No Cover"}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}