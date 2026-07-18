import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  BookOpen,
  Users,
  BookMarked,
  Menu,
  X,
  Star,
  Mail,
  Phone,
  Heart,
  Eye,
  ArrowRight,
} from "lucide-react";
// Real photographed book stack with leaf branches baked in (transparent PNG)
// — drop the supplied file at src/assets/book-stack.png. Only the hero
// illustration uses this; card fallbacks still use the CSS-built
// HardcoverBook below.
import bookStackImg from "../assets/book-stack.png";

/* ============================================================
   REALISTIC 3D HARDCOVER BOOK COMPONENT (fallback use only)
   Pure CSS/DOM — used when a featured book's real cover art 404s,
   so the card never degrades to a flat placeholder.
   ============================================================ */

// Curated "premium hardcover" palettes — deep, saturated, leathery,
// each with a matching foil/embossed accent rather than flat color.
const COVER_THEMES = {
  crimson: { base: "#7a1f2b", base2: "#4a0f18", foil: "#e8c77e", spine: "#3a0d13" },
  navy: { base: "#132a4d", base2: "#0a1830", foil: "#c9a227", spine: "#081326" },
  forest: { base: "#153729", base2: "#0b2018", foil: "#e8dcb5", spine: "#081711" },
  mustard: { base: "#a8791f", base2: "#7a5613", foil: "#2b2013", spine: "#5c410e" },
  plum: { base: "#3d1f4d", base2: "#22102c", foil: "#d8b4e2", spine: "#170a1e" },
  charcoal: { base: "#2a2a2e", base2: "#151517", foil: "#c9a227", spine: "#0e0e10" },
  teal: { base: "#0f4a4a", base2: "#082c2c", foil: "#e8dcb5", spine: "#051b1b" },
  rust: { base: "#8b4a3c", base2: "#5c2f24", foil: "#f0dcc0", spine: "#3a1d16" },
};

function HardcoverBook({
  theme = "navy",
  height = 210,
  title,
  author,
  tilt = -6,
  bookmark,
  className = "",
  style = {},
}) {
  const c = COVER_THEMES[theme] ?? COVER_THEMES.navy;
  const width = Math.round(height * 0.66);
  const spineW = Math.max(10, Math.round(height * 0.07));
  const pageW = Math.max(6, Math.round(height * 0.045));

  return (
    <div
      className={`relative ${className}`}
      style={{
        width: width + spineW + pageW,
        height,
        perspective: "900px",
        ...style,
      }}
    >
      <div
        className="relative w-full h-full transition-transform duration-500 ease-out"
        style={{
          transformStyle: "preserve-3d",
          transform: `rotateY(${tilt}deg) rotateX(2deg)`,
        }}
      >
        <div
          className="absolute top-[3%] bottom-[3%] rounded-r-[3px]"
          style={{
            left: spineW + width - 2,
            width: pageW,
            background:
              "repeating-linear-gradient(90deg, #f4ecd8 0px, #eee2c4 1px, #f7f1de 2px)",
            boxShadow: "inset -2px 0 3px rgba(0,0,0,0.15), 1px 1px 2px rgba(0,0,0,0.2)",
          }}
        />
        <div
          className="absolute left-1/2 -translate-x-1/2 rounded-full"
          style={{
            bottom: -10,
            width: width * 0.9,
            height: 14,
            background:
              "radial-gradient(ellipse at center, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 70%)",
            filter: "blur(2px)",
          }}
        />
        <div
          className="absolute top-0 h-full rounded-l-[3px]"
          style={{
            left: 0,
            width: spineW,
            background: `linear-gradient(90deg, ${c.spine} 0%, ${c.base2} 55%, ${c.base} 100%)`,
            boxShadow: "inset 1px 0 2px rgba(255,255,255,0.08)",
          }}
        />
        <div
          className="absolute top-0 h-full rounded-r-[2px] overflow-hidden"
          style={{
            left: spineW,
            width,
            background: `linear-gradient(135deg, ${c.base} 0%, ${c.base2} 100%)`,
            boxShadow:
              "6px 10px 22px rgba(0,0,0,0.35), inset -6px 0 10px rgba(0,0,0,0.25), inset 0 0 0 1px rgba(255,255,255,0.04)",
          }}
        >
          <div
            className="absolute inset-0 opacity-[0.15] mix-blend-overlay"
            style={{
              backgroundImage:
                "repeating-linear-gradient(115deg, rgba(255,255,255,0.5) 0px, transparent 1px, transparent 3px)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(115deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 28%, rgba(255,255,255,0) 72%, rgba(0,0,0,0.18) 100%)",
            }}
          />
          <div
            className="absolute rounded-[2px]"
            style={{
              inset: Math.max(6, width * 0.09),
              border: `1px solid ${c.foil}55`,
            }}
          />
          <div
            className="absolute inset-x-0 flex flex-col items-center text-center px-2"
            style={{ top: "20%" }}
          >
            <span
              className="font-serif font-bold leading-tight tracking-wide"
              style={{
                color: c.foil,
                fontSize: Math.max(9, width * 0.11),
                textShadow: "0 1px 1px rgba(0,0,0,0.5)",
              }}
            >
              {title}
            </span>
            <span
              className="w-6 h-[1.5px] my-1.5 opacity-70"
              style={{ background: c.foil }}
            />
            {author && (
              <span
                className="uppercase tracking-widest opacity-85"
                style={{ color: c.foil, fontSize: Math.max(6, width * 0.058) }}
              >
                {author}
              </span>
            )}
          </div>
        </div>
        {bookmark && (
          <div
            className="absolute"
            style={{
              left: spineW + width * 0.72,
              top: -4,
              width: Math.max(6, width * 0.09),
              height: height * 0.42,
              background: `linear-gradient(180deg, ${bookmark}, ${bookmark}cc)`,
              clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 82%, 0 100%)",
              boxShadow: "1px 1px 3px rgba(0,0,0,0.3)",
            }}
          />
        )}
      </div>
    </div>
  );
}

/* ============================================================
   HERO ILLUSTRATION — the real photographed book-stack PNG.
   Same warm glow + breathing ground shadow + gentle float +
   fade-in on mount + hover lift as before.
   ============================================================ */
function HeroBookImage() {
  return (
    <div className="relative w-full max-w-lg mx-auto h-[420px] sm:h-[520px] flex items-end justify-center">
      {/* warm radial glow behind the stack, for a "floating" feel */}
      <div
        className="absolute inset-x-0 bottom-4 h-80 -z-0"
        style={{
          background:
            "radial-gradient(45% 70% at 55% 60%, rgba(233,201,120,0.30) 0%, rgba(233,201,120,0) 72%)",
        }}
      />

      {/* small top-right leaf sprig — matches the reference composition */}
      <svg
        viewBox="0 0 60 80"
        width="52"
        height="70"
        className="absolute right-2 top-1 text-primary-light z-10"
        style={{ transform: "rotate(18deg)" }}
      >
        <path
          d="M30 78C30 78 6 62 8 34C10 10 30 2 30 2C30 2 50 10 52 34C54 62 30 78 30 78Z"
          fill="currentColor"
          opacity="0.85"
        />
        <path d="M30 6 L30 74" stroke="#0d3b20" strokeWidth="1.5" opacity="0.4" />
      </svg>

      {/* the book stack itself — leaves are already part of the photo,
          so this is the only visual element needed. Fades in on load,
          floats, lifts on hover. Sits at z-10, below the stat cards. */}
      <div className="relative z-10 animate-book-fade-in">
        <div className="animate-book-float hero-book-hover">
          <img
            src={bookStackImg}
            alt="Stack of hardcover library books surrounded by leaves"
            className="w-[380px] sm:w-[460px] h-auto object-contain drop-shadow-[0_30px_36px_rgba(0,0,0,0.4)]"
            draggable={false}
          />
        </div>
      </div>

      {/* soft grounded shadow puddle beneath the stack, breathing gently */}
      <div
        className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full -z-0 animate-shadow-breathe"
        style={{
          width: "62%",
          height: 26,
          background: "radial-gradient(ellipse at center, rgba(20,15,10,0.34) 0%, rgba(20,15,10,0) 72%)",
          filter: "blur(3px)",
        }}
      />
    </div>
  );
}

/* Tiny book-spine glyph used inside category cards as a "preview". */
function CategorySpinePreview({ colors }) {
  return (
    <div className="flex items-end gap-[3px] h-8">
      {colors.map((c, i) => (
        <div
          key={i}
          className="rounded-[1.5px] transition-transform duration-300 group-hover:-translate-y-0.5"
          style={{
            width: 5 + (i % 2) * 2,
            height: 18 + i * 4,
            background: `linear-gradient(180deg, ${c}, ${c}cc)`,
            boxShadow: "0 1px 2px rgba(0,0,0,0.25)",
            transitionDelay: `${i * 40}ms`,
          }}
        />
      ))}
    </div>
  );
}

// lucide-react dropped brand/logo icons (Facebook, Twitter, YouTube, Instagram) in newer
// versions since they're trademarked assets — these are small inline replacements.
function FacebookIcon(props) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" {...props}>
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06C2 17.08 5.66 21.23 10.44 22v-7.03H7.9v-2.91h2.54V9.85c0-2.51 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.44 2.91h-2.34V22C18.34 21.23 22 17.08 22 12.06Z" />
    </svg>
  );
}
function TwitterIcon(props) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" {...props}>
      <path d="M22 5.9c-.7.3-1.5.6-2.3.7.8-.5 1.5-1.3 1.8-2.3-.8.5-1.7.8-2.6 1a4.1 4.1 0 0 0-7 3.7A11.6 11.6 0 0 1 3.4 4.8a4.1 4.1 0 0 0 1.3 5.5c-.7 0-1.3-.2-1.9-.5v.1c0 2 1.4 3.6 3.3 4a4.2 4.2 0 0 1-1.9.1 4.1 4.1 0 0 0 3.8 2.9A8.3 8.3 0 0 1 2 18.6a11.6 11.6 0 0 0 6.3 1.8c7.5 0 11.7-6.3 11.7-11.7v-.5c.8-.6 1.5-1.3 2-2.3Z" />
    </svg>
  );
}
function YoutubeIcon(props) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" {...props}>
      <path d="M21.6 7.2s-.2-1.5-.8-2.1c-.8-.8-1.7-.8-2.1-.9C15.9 4 12 4 12 4h0s-3.9 0-6.7.2c-.4 0-1.3.1-2.1.9-.6.6-.8 2.1-.8 2.1S2.2 9 2.2 10.7v1.6c0 1.7.2 3.5.2 3.5s.2 1.5.8 2.1c.8.8 1.8.8 2.3.9 1.7.2 7.5.2 7.5.2s3.9 0 6.7-.2c.4 0 1.3-.1 2.1-.9.6-.6.8-2.1.8-2.1s.2-1.7.2-3.5v-1.6c0-1.7-.2-3.5-.2-3.5ZM9.9 14.6V8.9l5.4 2.9-5.4 2.8Z" />
    </svg>
  );
}
function InstagramIcon(props) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="3.6" />
      <circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

const CATEGORIES = [
  { name: "Programming", count: "1,250 Books", icon: "💻", spines: ["#132a4d", "#7a1f2b", "#153729"] },
  { name: "Science", count: "980 Books", icon: "🔬", spines: ["#0f4a4a", "#132a4d", "#2a2a2e"] },
  { name: "Technology", count: "1,100 Books", icon: "📱", spines: ["#2a2a2e", "#a8791f", "#132a4d"] },
  { name: "Literature", count: "1,340 Books", icon: "📖", spines: ["#7a1f2b", "#3d1f4d", "#a8791f"] },
  { name: "History", count: "870 Books", icon: "🏛️", spines: ["#a8791f", "#8b4a3c", "#153729"] },
  { name: "Business", count: "950 Books", icon: "💼", spines: ["#153729", "#132a4d", "#2a2a2e"] },
];

const THEME_CYCLE = ["mustard", "crimson", "navy", "forest", "plum", "teal", "rust", "charcoal"];

const FEATURED_BOOKS = [
  { title: "Atomic Habits", author: "James Clear", rating: 4.8, isbn: "9780735211292", category: "Business", available: true },
  { title: "1984", author: "George Orwell", rating: 4.7, isbn: "9780451524935", category: "Literature", available: true },
  { title: "Sapiens", author: "Yuval Noah Harari", rating: 4.8, isbn: "9780062316097", category: "History", available: false },
  { title: "The Hobbit", author: "J.R.R. Tolkien", rating: 4.6, isbn: "9780547928227", category: "Literature", available: true },
  { title: "Thinking, Fast and Slow", author: "Daniel Kahneman", rating: 4.7, isbn: "9780374533557", category: "Science", available: true },
];

const NAV_LINKS = [
  { label: "Home", href: "#top" },
  { label: "Books", href: "#featured" },
  { label: "Categories", href: "#categories" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];

/* Premium featured-book card: real cover art, tilt-on-hover, rating,
   category + availability badges, favorite heart, quick-view, and a
   borrow button that slides in from the bottom. */
function FeaturedBookCard({ book, theme }) {
  const [fav, setFav] = useState(false);
  const [broken, setBroken] = useState(false);

  return (
    <Link
      to="/register"
      className="group relative block rounded-2xl p-3 border border-black/5 shadow-sm hover:shadow-2xl transition-all duration-300 hover:-translate-y-2"
      style={{
        background: "linear-gradient(160deg, rgba(255,255,255,0.9), rgba(255,255,255,0.6))",
        backdropFilter: "blur(6px)",
      }}
    >
      {/* ambient hover glow */}
      <div className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-primary/10 blur-md -z-10" />

      {/* favorite */}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          setFav((v) => !v);
        }}
        aria-label="Toggle favorite"
        className="absolute top-4 right-4 z-20 w-7 h-7 rounded-full bg-white/90 shadow flex items-center justify-center transition-transform duration-200 hover:scale-110 active:scale-95"
      >
        <Heart
          size={14}
          className={`transition-all duration-200 ${fav ? "fill-rose-500 text-rose-500 scale-110" : "text-gray-400"}`}
        />
      </button>

      <div
        className="relative overflow-hidden rounded-lg mb-3 transition-transform duration-300 ease-out group-hover:-translate-y-1"
        style={{ transformStyle: "preserve-3d" }}
      >
        {!broken ? (
          <img
            src={`https://covers.openlibrary.org/b/isbn/${book.isbn}-L.jpg`}
            alt={book.title}
            className="w-full aspect-[2/3] object-cover shadow-md transition-transform duration-500 ease-out group-hover:scale-105"
            style={{ boxShadow: "3px 6px 14px rgba(0,0,0,0.25)" }}
            onError={() => setBroken(true)}
          />
        ) : (
          <div className="flex justify-center py-2">
            <HardcoverBook theme={theme} height={188} title={book.title} author={book.author} tilt={-8} />
          </div>
        )}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />

        {/* quick view */}
        <button
          type="button"
          onClick={(e) => e.preventDefault()}
          className="absolute bottom-2 right-2 w-7 h-7 rounded-full bg-white/90 shadow flex items-center justify-center opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all duration-300"
          aria-label="Quick view"
        >
          <Eye size={13} className="text-gray-600" />
        </button>
      </div>

      <div className="flex items-center gap-1.5 mb-1 flex-wrap">
        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-primary/10 text-primary">
          {book.category}
        </span>
        <span
          className={`text-[10px] font-medium px-2 py-0.5 rounded-full flex items-center gap-1 ${
            book.available ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-500"
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${book.available ? "bg-emerald-500" : "bg-gray-400"}`}
          />
          {book.available ? "Available" : "Issued"}
        </span>
      </div>

      <p className="text-sm font-semibold leading-tight line-clamp-2 group-hover:text-primary transition-colors duration-200">
        {book.title}
      </p>
      <p className="text-xs text-gray-400 mt-0.5">{book.author}</p>
      <div className="flex items-center gap-1 mt-1">
        <Star size={12} className="fill-accent-yellow text-accent-yellow" />
        <span className="text-xs text-gray-500">{book.rating}</span>
      </div>

      {/* borrow button — slides in on hover, always present (not hidden) on touch */}
      <div className="mt-2 h-0 group-hover:h-8 overflow-hidden transition-all duration-300">
        <span className="block w-full text-center bg-primary group-hover:bg-primary-dark text-white text-xs font-medium py-1.5 rounded-lg translate-y-2 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300">
          Borrow Book
        </span>
      </div>
    </Link>
  );
}

/* Small reusable floating stat card used around the hero illustration.
   White glass background, 18px radius, soft shadow, fixed ~180x70 size
   so text never wraps oddly, gentle independent float so the trio
   doesn't move in lockstep. Positioned purely via the `style` prop
   (top/right/bottom/left as percentages) so it never depends on
   fixed pixel offsets that could push it off-screen. */
function StatCard({ icon, value, label, style = {}, floatClass = "animate-card-float-1" }) {
  return (
    <div
      className={`absolute z-20 bg-white backdrop-blur-md rounded-[18px] shadow-lg hover:shadow-xl flex items-center gap-3 px-4 transition-shadow duration-300 border border-white/60 ${floatClass}`}
      style={{
        width: 180,
        height: 70,
        maxWidth: "calc(100% - 16px)",
        boxShadow: "0 8px 24px rgba(0,0,0,0.14), 0 2px 8px rgba(0,0,0,0.08)",
        ...style,
      }}
    >
      <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="font-bold text-sm leading-tight">{value}</p>
        <p className="text-xs text-gray-400 leading-tight truncate">{label}</p>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const [search, setSearch] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    // Full catalog search requires an account — send them to sign up with the query preserved
    navigate(`/register?intent=search&q=${encodeURIComponent(search)}`);
  };

  const filteredBooks = activeCategory
    ? FEATURED_BOOKS.filter((b) => b.category === activeCategory)
    : FEATURED_BOOKS;

  // Shared stat card content so desktop (floating) and mobile (stacked)
  // layouts stay in sync.
  const STATS = [
    {
      icon: <BookMarked size={18} className="text-primary" />,
      value: "50K+",
      label: "Books Available",
      style: { top: "8%", right: "10%" },
      floatClass: "animate-card-float-1",
    },
    {
      icon: <Users size={18} className="text-primary" />,
      value: "8K+",
      label: "Happy Students",
      style: { top: "38%", right: "6%" },
      floatClass: "animate-card-float-2",
    },
    {
      icon: <BookOpen size={18} className="text-primary" />,
      value: "2.5K+",
      label: "Books Issued",
      style: { bottom: "10%", left: "8%" },
      floatClass: "animate-card-float-3",
    },
  ];

  return (
    <div id="top" className="min-h-screen bg-cream text-gray-800">
      {/* local keyframes for the floating book animation + reduced-motion guard */}
      <style>{`
        @keyframes book-float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        .animate-book-float { animation: book-float 4.5s ease-in-out infinite; }

        @keyframes book-fade-in {
          0% { opacity: 0; transform: translateY(18px) scale(0.97); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        .animate-book-fade-in { animation: book-fade-in 0.9s cubic-bezier(0.16, 1, 0.3, 1) both; animation-delay: 0.15s; }

        .hero-book-hover { transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
        .hero-book-hover:hover { transform: scale(1.035) translateY(-4px); }

        @keyframes shadow-breathe {
          0%, 100% { transform: translateX(-50%) scaleX(1); opacity: 1; }
          50% { transform: translateX(-50%) scaleX(0.88); opacity: 0.75; }
        }
        .animate-shadow-breathe { animation: shadow-breathe 4.5s ease-in-out infinite; }

        @keyframes fade-up {
          0% { opacity: 0; transform: translateY(14px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-up { animation: fade-up 0.7s cubic-bezier(0.16, 1, 0.3, 1) both; }

        /* gentle independent float for the three stat cards, staggered
           so they never move in unison — reads as ambient, not busy */
        @keyframes card-float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-7px); }
        }
        .animate-card-float-1 { animation: card-float 3.8s ease-in-out infinite; }
        .animate-card-float-2 { animation: card-float 4.3s ease-in-out infinite; animation-delay: 0.4s; }
        .animate-card-float-3 { animation: card-float 4.6s ease-in-out infinite; animation-delay: 0.9s; }

        .nav-link { position: relative; }
        .nav-link::after {
          content: "";
          position: absolute;
          left: 0;
          bottom: -4px;
          width: 100%;
          height: 2px;
          background: currentColor;
          color: inherit;
          transform: scaleX(0);
          transform-origin: right;
          transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .nav-link:hover::after,
        .nav-link:focus-visible::after {
          transform: scaleX(1);
          transform-origin: left;
        }

        @media (prefers-reduced-motion: reduce) {
          .animate-book-float, .animate-fade-up, .animate-book-fade-in,
          .hero-book-hover, .animate-shadow-breathe,
          .animate-card-float-1, .animate-card-float-2, .animate-card-float-3 {
            animation: none; transition: none;
          }
          .hero-book-hover:hover { transform: none; }
          .nav-link::after { transition: none; }
        }
      `}</style>

      {/* Header / Nav */}
      <header
        className={`sticky top-0 z-30 bg-cream/90 backdrop-blur border-b transition-shadow duration-300 ${
          scrolled ? "border-black/5 shadow-[0_2px_16px_rgba(0,0,0,0.06)]" : "border-black/0"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-sm">
              <BookOpen size={18} className="text-white" />
            </div>
            <span className="font-semibold text-lg tracking-tight">Smart Library</span>
          </div>

          <nav className="hidden md:flex items-center gap-9 text-sm font-medium text-gray-600">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="nav-link py-1 hover:text-primary transition-colors duration-200"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden md:block">
            <Link
              to="/login"
              className="bg-primary hover:bg-primary-dark text-white px-5 py-2 rounded-lg text-sm font-medium shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
            >
              Login
            </Link>
          </div>

          <button
            className="md:hidden text-gray-600 transition-transform duration-200 active:scale-90"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden bg-cream border-t border-black/5 px-6 py-4 space-y-3 animate-fade-up">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block text-sm font-medium text-gray-600 hover:text-primary transition-colors duration-200"
              >
                {link.label}
              </a>
            ))}
            <Link
              to="/login"
              className="block bg-primary text-white text-center px-5 py-2 rounded-lg text-sm font-medium mt-2 transition-transform duration-200 active:scale-95"
            >
              Login
            </Link>
          </div>
        )}
      </header>

      {/* Hero — spacing tightened: top padding reduced from py-16/py-20 to
          pt-3/pt-6 so "Discover Books" sits close under the navbar, matching
          the reference. Bottom padding, columns, illustration size, and stat
          card positions are unchanged. */}
      <section className="max-w-7xl mx-auto px-6 pt-3 pb-10 md:pt-6 md:pb-14 grid md:grid-cols-[45%_55%] gap-8 items-center overflow-visible">
        <div className="animate-fade-up">
          <h1 className="text-4xl md:text-5xl font-bold leading-[1.1] tracking-tight mb-5">
            Discover Books<br />
            <span className="text-primary">Expand Knowledge</span>
          </h1>
          <p className="text-gray-500 mb-7 max-w-md leading-relaxed">
            Your gateway to thousands of books across various genres. Read. Learn. Grow.
          </p>

          <form
            onSubmit={handleSearchSubmit}
            className="flex items-center gap-2 bg-white rounded-xl border border-gray-200 px-4 py-3 mb-7 max-w-md shadow-sm transition-shadow duration-300 focus-within:shadow-[0_4px_24px_rgba(0,0,0,0.08)] focus-within:border-primary/40"
          >
            <Search size={18} className="text-gray-400 shrink-0" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, author or category..."
              className="flex-1 outline-none text-sm bg-transparent"
            />
            <button
              type="submit"
              className="bg-primary hover:bg-primary-dark text-white px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
            >
              Search
            </button>
          </form>

          <div className="flex gap-3">
            <Link
              to="/register"
              className="group bg-primary hover:bg-primary-dark text-white px-6 py-2.5 rounded-lg text-sm font-medium shadow-sm hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-1.5"
            >
              Explore Books
              <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
            <a
              href="#about"
              className="border border-gray-300 hover:border-primary hover:text-primary px-6 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 hover:-translate-y-0.5"
            >
              Learn More
            </a>
          </div>
        </div>

        <div className="w-full">
          {/* Illustration + floating cards stage. overflow-visible is load
              bearing: cards float slightly past the arch's edge and must
              not be clipped. Illustration size, min-height, and stat card
              positions are unchanged from before — only the outer section's
              top padding above was reduced. */}
          <div className="relative flex justify-center items-center py-8 sm:py-10 min-h-[440px] sm:min-h-[560px] overflow-visible">
            {/* Emerald arch/blob backdrop — solid flat color, no gradient,
                smooth curved edges, sits behind the books (-z-10). */}
            <div
              className="absolute -z-10"
              style={{
                width: "78%",
                maxWidth: 420,
                height: "94%",
                maxHeight: 520,
                right: "6%",
                top: "0%",
                background: "#166B4E",
                borderRadius: "50% 50% 42px 42px / 45% 45% 42px 42px",
              }}
            />

            <HeroBookImage />

            {/* Floating stat cards — desktop/tablet only. Positioned with
                percentages relative to this stage, never fixed pixels,
                so they stay fully on-screen at every width. z-20 keeps
                them above both the arch and the book illustration. */}
            {STATS.map((s) => (
              <div key={s.label} className="hidden sm:block">
                <StatCard {...s} />
              </div>
            ))}
          </div>

          {/* Mobile: stat cards stack in a row below the illustration
              instead of floating, so nothing is ever clipped or hidden
              behind the books on small screens. */}
          <div className="flex sm:hidden flex-wrap justify-center gap-3 -mt-2 pb-2">
            {STATS.map((s) => (
              <div
                key={s.label}
                className="bg-white/90 backdrop-blur-md rounded-[18px] shadow-lg flex items-center gap-3 px-4 border border-white/60"
                style={{ width: 180, height: 70 }}
              >
                <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  {s.icon}
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-sm leading-tight">{s.value}</p>
                  <p className="text-xs text-gray-400 leading-tight truncate">{s.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section id="categories" className="max-w-7xl mx-auto px-6 py-14">
        <h2 className="text-2xl font-bold mb-1 tracking-tight">Popular Categories</h2>
        <p className="text-gray-500 mb-8">Explore books across different categories</p>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              onClick={() => setActiveCategory(activeCategory === cat.name ? null : cat.name)}
              className={`group relative overflow-hidden rounded-2xl p-5 text-left shadow-sm hover:shadow-xl border-2 transition-all duration-300 ease-out hover:-translate-y-1.5 ${
                activeCategory === cat.name ? "border-primary shadow-lg" : "border-transparent"
              }`}
              style={{
                background: "linear-gradient(160deg, rgba(255,255,255,0.95), rgba(46,107,80,0.06))",
              }}
            >
              <div className="flex items-start justify-between">
                <span className="text-2xl transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6 inline-block">
                  {cat.icon}
                </span>
                <CategorySpinePreview colors={cat.spines} />
              </div>
              <p className="font-medium text-sm mt-3">{cat.name}</p>
              <p className="text-xs text-gray-400">{cat.count}</p>
            </button>
          ))}
        </div>
        {activeCategory && (
          <p className="text-sm text-gray-500 mt-4 animate-fade-up">
            Showing featured books in <span className="font-medium text-primary">{activeCategory}</span> —{" "}
            <button onClick={() => setActiveCategory(null)} className="underline hover:text-primary transition-colors">
              clear filter
            </button>
          </p>
        )}
      </section>

      {/* Featured Books */}
      <section id="featured" className="max-w-7xl mx-auto px-6 py-14">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold mb-1 tracking-tight">Featured Books</h2>
            <p className="text-gray-500">Handpicked books just for you</p>
          </div>
          <Link
            to="/register"
            className="group text-primary text-sm font-medium hover:underline flex items-center gap-1"
          >
            View All
            <ArrowRight size={14} className="transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
          {filteredBooks.length === 0 ? (
            <p className="text-gray-400 col-span-full">No featured books in this category yet.</p>
          ) : (
            filteredBooks.map((book, i) => (
              <FeaturedBookCard key={book.isbn} book={book} theme={THEME_CYCLE[i % THEME_CYCLE.length]} />
            ))
          )}
        </div>
      </section>

      {/* CTA banner */}
      <section id="about" className="max-w-7xl mx-auto px-6 py-6">
        <div className="relative bg-gradient-to-r from-primary via-primary to-primary-dark rounded-2xl px-8 py-10 flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden shadow-lg">
          {/* decorative glow accents */}
          <div className="absolute -top-10 -right-10 w-48 h-48 bg-white/10 rounded-full blur-2xl" />
          <div className="absolute -bottom-14 left-1/3 w-56 h-56 bg-black/10 rounded-full blur-2xl" />

          <div className="relative z-10 text-center md:text-left">
            <h3 className="text-white text-xl font-bold mb-1 tracking-tight">Join Our Library Today</h3>
            <p className="text-white/70 text-sm">Become a member and start your reading journey with us.</p>
          </div>
          <Link
            to="/register"
            className="relative z-10 bg-accent-yellow hover:brightness-95 text-primary-dark font-semibold px-6 py-3 rounded-lg text-sm shadow-md hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap"
          >
            Get Started
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
        <div className="col-span-2 md:col-span-1">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center">
              <BookOpen size={14} className="text-white" />
            </div>
            <span className="font-semibold tracking-tight">Smart Library</span>
          </div>
          <p className="text-gray-400 text-xs leading-relaxed">Your gateway to knowledge and endless possibilities.</p>
          <div className="flex gap-3 mt-4 text-gray-400">
            <FacebookIcon className="hover:text-primary hover:-translate-y-0.5 transition-all duration-200 cursor-pointer" />
            <TwitterIcon className="hover:text-primary hover:-translate-y-0.5 transition-all duration-200 cursor-pointer" />
            <YoutubeIcon className="hover:text-primary hover:-translate-y-0.5 transition-all duration-200 cursor-pointer" />
            <InstagramIcon className="hover:text-primary hover:-translate-y-0.5 transition-all duration-200 cursor-pointer" />
          </div>
        </div>

        <div>
          <p className="font-medium mb-3">Quick Links</p>
          <ul className="space-y-2 text-gray-400 text-xs">
            <li><a href="#top" className="hover:text-primary transition-colors duration-200">Home</a></li>
            <li><a href="#featured" className="hover:text-primary transition-colors duration-200">Books</a></li>
            <li><a href="#categories" className="hover:text-primary transition-colors duration-200">Categories</a></li>
            <li><a href="#about" className="hover:text-primary transition-colors duration-200">About Us</a></li>
          </ul>
        </div>

        <div>
          <p className="font-medium mb-3">Help</p>
          <ul className="space-y-2 text-gray-400 text-xs">
            <li className="hover:text-primary transition-colors duration-200 cursor-pointer w-fit">FAQs</li>
            <li className="hover:text-primary transition-colors duration-200 cursor-pointer w-fit">Borrowing Guide</li>
            <li className="hover:text-primary transition-colors duration-200 cursor-pointer w-fit">Return Policy</li>
            <li className="hover:text-primary transition-colors duration-200 cursor-pointer w-fit">Privacy Policy</li>
          </ul>
        </div>

        <div>
          <p className="font-medium mb-3">Connect</p>
          <div className="space-y-2 text-gray-400 text-xs">
            <p className="flex items-center gap-2 hover:text-primary transition-colors duration-200 w-fit cursor-pointer">
              <Mail size={14} /> info@smartlibrary.com
            </p>
            <p className="flex items-center gap-2 hover:text-primary transition-colors duration-200 w-fit cursor-pointer">
              <Phone size={14} /> +91 98765 43210
            </p>
          </div>
        </div>
      </footer>

      <div className="text-center text-xs text-gray-400 pb-6 border-t border-black/5 pt-6">
        © 2026 Smart Library. All rights reserved.
      </div>
    </div>
  );
}