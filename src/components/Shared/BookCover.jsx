/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";

// Give up on a cover that hasn't loaded by then (dead hosts can hang ~15-30s).
const LOAD_TIMEOUT_MS = 6000;

// Gradients for generated covers; a book always gets the same one (picked from its title).
const PALETTES = [
  ["#00897B", "#004D40"],
  ["#880769", "#4A0439"],
  ["#1E3A8A", "#0F1E4A"],
  ["#B45309", "#6B2F05"],
  ["#7C3AED", "#3B1C70"],
  ["#BE123C", "#6A0A21"],
  ["#0E7490", "#083F4E"],
  ["#4D7C0F", "#2A4508"],
];

const hash = (text = "") => [...text].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

// A designed "dummy" cover with the book's title and author, used when there is no image.
export const GeneratedCover = ({ title = "Untitled", author = "" }) => {
  const [from, to] = PALETTES[hash(title) % PALETTES.length];
  return (
    <div
      className="relative w-full h-full flex flex-col justify-between p-4 text-white text-left overflow-hidden select-none"
      style={{ background: `linear-gradient(150deg, ${from}, ${to})` }}
      role="img"
      aria-label={`${title}${author ? ` by ${author}` : ""}`}
    >
      {/* book spine + decorative rings */}
      <span className="absolute left-0 top-0 h-full w-2 bg-black/25" />
      <span className="absolute -right-10 -top-10 h-32 w-32 rounded-full border-[10px] border-white/10" />
      <span className="absolute -left-6 bottom-10 h-20 w-20 rounded-full bg-white/5" />

      <span className="relative text-[10px] uppercase tracking-[0.25em] text-white/70">Book Berry</span>
      <span className="relative font-serif font-bold leading-tight text-lg md:text-xl line-clamp-4 break-words">
        {title}
      </span>
      <span className="relative">
        <span className="block h-0.5 w-10 bg-white/60 mb-2" />
        <span className="block text-xs md:text-sm text-white/85 line-clamp-2">{author}</span>
      </span>
    </div>
  );
};

/**
 * Portrait (2:3) book cover. Loads lazily and falls back to a generated cover when the image
 * URL is missing, broken, or its host is down (e.g. dead i.ibb.co links).
 * `className` styles the frame (size, rounding, shadow).
 */
const BookCover = ({ src, title, author, className = "", eager = false, zoomOnHover = false }) => {
  const [failed, setFailed] = useState(!src);
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef(null);

  useEffect(() => {
    setFailed(!src);
    setLoaded(false);
    if (!src) return;
    let timer;
    const img = imgRef.current;
    const startTimer = () => {
      timer = setTimeout(() => {
        if (!img?.complete || !img.naturalWidth) setFailed(true);
      }, LOAD_TIMEOUT_MS);
    };
    // Lazy images only start loading near the viewport, so start the clock then.
    if (eager || !("IntersectionObserver" in window) || !img) {
      startTimer();
      return () => clearTimeout(timer);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          observer.disconnect();
          startTimer();
        }
      },
      { rootMargin: "200px" }
    );
    observer.observe(img);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, [src, eager]);

  return (
    <div className={`relative aspect-[2/3] overflow-hidden rounded-md bg-base-300 shadow-md ${className}`}>
      {failed ? (
        <GeneratedCover title={title} author={author} />
      ) : (
        <>
          {!loaded && <div className="absolute inset-0 animate-pulse bg-base-300" />}
          <img
            ref={imgRef}
            src={src}
            alt={title ? `Cover of ${title}` : "Book cover"}
            className={`h-full w-full object-cover transition duration-300 ${loaded ? "opacity-100" : "opacity-0"} ${
              zoomOnHover ? "group-hover:scale-110" : ""
            }`}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
          />
        </>
      )}
    </div>
  );
};

export default BookCover;
