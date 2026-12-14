// SweetAlert2 dialogs that match the site's light/dark theme. The library is loaded on first use.
const currentTheme = () => (document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light");

export async function alert(options) {
  const { default: Swal } = await import("sweetalert2");
  return Swal.fire({ theme: currentTheme(), confirmButtonColor: "#00897B", ...options });
}

// Escapes text for the `html` option.
export const escapeHtml = (text) =>
  String(text ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
