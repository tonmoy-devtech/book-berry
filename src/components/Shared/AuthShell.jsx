/* eslint-disable react/prop-types */
import { Link } from "react-router-dom";

// Theme-aware input style shared by the auth forms.
export const inputClass =
  "input input-bordered w-full bg-base-100 focus:border-[#00897B] focus:outline-none focus:ring-2 focus:ring-[#00897B]/20";

// Label + control + error message.
export const Field = ({ label, htmlFor, error, action, children }) => (
  <div className="form-control w-full">
    <div className="mb-1.5 flex items-center justify-between">
      <label htmlFor={htmlFor} className="text-sm font-medium">
        {label}
      </label>
      {action}
    </div>
    {children}
    {error && (
      <p role="alert" className="mt-1 text-sm text-error">
        {error}
      </p>
    )}
  </div>
);

/**
 * Centered card split 50/50: illustration panel (md+) | form.
 * The panel keeps a light brand gradient in both themes so the illustrations' white
 * backgrounds blend in (mix-blend-multiply) instead of showing as a white box.
 */
const AuthShell = ({ image, imageAlt, panelTitle, panelText, children }) => (
  <section className="flex min-h-[calc(100vh-7rem)] items-center justify-center py-8 md:py-12">
    <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-base-300 bg-base-100 shadow-2xl md:grid-cols-2">
      <div className="relative hidden flex-col items-center justify-center gap-6 overflow-hidden bg-gradient-to-br from-[#E0F2F1] via-[#F3FAF9] to-[#FCE4EC] p-10 text-[#004D40] md:flex">
        <span className="absolute -left-16 -top-16 h-48 w-48 rounded-full bg-[#00897B]/10" />
        <span className="absolute -bottom-20 -right-10 h-56 w-56 rounded-full bg-[#880769]/10" />
        <Link to="/" className="relative self-start font-mono text-2xl font-bold italic text-[#00897B]">
          BookBerry
        </Link>
        <img src={image} alt={imageAlt} className="relative w-full max-w-sm mix-blend-multiply" />
        <div className="relative max-w-sm text-center">
          <h2 className="text-2xl font-bold">{panelTitle}</h2>
          <p className="mt-2 text-sm opacity-80">{panelText}</p>
        </div>
      </div>

      <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-14">{children}</div>
    </div>
  </section>
);

export default AuthShell;
