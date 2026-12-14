import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import { refreshBooks, updateBooks } from "../../../api/booksStore";
import { apiFetch } from "../../../api/client";
import BookCover from "../../Shared/BookCover";
import StockBadge from "../../Shared/StockBadge";
import { alert, escapeHtml } from "../../utilities/alert";

// One book in the admin list: cover, key facts and Details / Update / Delete actions.
const Product = ({ product }) => {
  const { image_url, title, author, price, subject, stock, _id } = product;

  const handleDelete = async () => {
    const result = await alert({
      title: "Delete this book?",
      html: `<b>${escapeHtml(title)}</b> will be removed from the shop.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Delete",
      confirmButtonColor: "#dc2626",
    });
    if (!result.isConfirmed) return;
    try {
      await apiFetch(`/books/${_id}`, { method: "DELETE" });
      updateBooks((books) => books.filter((b) => b._id !== _id));
      refreshBooks({ force: true }).catch(() => {});
      toast.success("Book removed");
    } catch (error) {
      console.error(error);
      alert({ icon: "error", title: "Failed to delete the book", text: error.message });
    }
  };

  return (
    <div className="flex gap-4 rounded-xl border border-base-300 bg-base-200/60 p-4">
      <BookCover src={image_url} title={title} author={author} className="w-20 shrink-0 rounded md:w-24" />
      <div className="flex min-w-0 flex-1 flex-col">
        <h3 className="truncate font-semibold text-[#00897B]" title={title}>{title}</h3>
        {author && <p className="truncate text-sm opacity-70">{author}</p>}
        <p className="mt-1 text-sm">
          <span className="font-semibold">{price}$</span>
          {subject && <span className="opacity-60"> · {subject}</span>}
        </p>
        <StockBadge stock={stock} showCount className="mt-1 !text-xs" />
        <div className="mt-auto flex flex-wrap gap-2 pt-3">
          <Link to={`/books/${_id}`} className="btn btn-xs btn-ghost border border-base-300">Details</Link>
          <Link to={`/dashboard/update/${_id}`} className="btn btn-xs border-none bg-[#00897B] text-white hover:bg-[#00695C]">Update</Link>
          <button type="button" onClick={handleDelete} className="btn btn-xs border-none bg-red-600 text-white hover:bg-red-700">Delete</button>
        </div>
      </div>
    </div>
  );
};

export default Product;
