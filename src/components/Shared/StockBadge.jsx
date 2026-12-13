/* eslint-disable react/prop-types */

const STYLES = {
  in_stock: { dot: "bg-emerald-500", text: "text-emerald-600 dark:text-emerald-400" },
  low_stock: { dot: "bg-amber-500", text: "text-amber-600 dark:text-amber-400" },
  out_of_stock: { dot: "bg-red-500", text: "text-red-600 dark:text-red-400" },
};

const stockLabel = (stock) => {
  if (!stock) return "";
  if (stock.status === "out_of_stock") return "Out of stock";
  if (stock.status === "low_stock") return `Only ${stock.quantity} left`;
  return "In stock";
};

// Coloured dot + label, e.g. "● In stock · 14 available" or "● Only 3 left".
const StockBadge = ({ stock, showCount = false, className = "" }) => {
  if (!stock) return null;
  const style = STYLES[stock.status] || STYLES.in_stock;
  return (
    <span className={`inline-flex items-center gap-2 text-sm font-semibold ${style.text} ${className}`}>
      <span className="relative flex h-2.5 w-2.5">
        {stock.status !== "out_of_stock" && (
          <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${style.dot}`} />
        )}
        <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${style.dot}`} />
      </span>
      {stockLabel(stock)}
      {showCount && stock.status === "in_stock" && (
        <span className="font-normal opacity-80">· {stock.quantity} available</span>
      )}
    </span>
  );
};

export default StockBadge;
