const createError = require("http-errors");

// Below or at this many copies a book is shown as "low stock".
const LOW_STOCK_THRESHOLD = 5;
// Largest quantity a single order may contain.
const MAX_ORDER_QUANTITY = 10;

function stockStatus(quantity) {
  if (quantity <= 0) return "out_of_stock";
  if (quantity <= LOW_STOCK_THRESHOLD) return "low_stock";
  return "in_stock";
}

/**
 * Stock as the API returns it. Only `stock.quantity` is stored; the rest is derived so it can
 * never disagree with the quantity. Books saved before stock existed count as out of stock
 * until `npm run migrate:stock` (or an edit in the dashboard) gives them a quantity.
 */
function withStock(book) {
  if (!book) return book;
  const quantity = Number.isInteger(book.stock?.quantity) ? book.stock.quantity : 0;
  return {
    ...book,
    stock: {
      quantity,
      status: stockStatus(quantity),
      lowStockThreshold: LOW_STOCK_THRESHOLD,
      maxPerOrder: Math.min(quantity, MAX_ORDER_QUANTITY),
    },
  };
}

// Accepts `12`, `"12"` or `{ quantity: 12 }`; returns the stored shape `{ quantity }`.
function parseStockInput(value) {
  const raw = value !== null && typeof value === "object" ? value.quantity : value;
  const quantity = Number(raw);
  if (raw === "" || raw === null || !Number.isInteger(quantity) || quantity < 0 || quantity > 100000) {
    throw createError(400, "Stock must be a whole number of 0 or more");
  }
  return { quantity };
}

function parseOrderQuantity(value) {
  const quantity = Number(value ?? 1);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_ORDER_QUANTITY) {
    throw createError(400, `Quantity must be between 1 and ${MAX_ORDER_QUANTITY}`);
  }
  return quantity;
}

module.exports = {
  LOW_STOCK_THRESHOLD,
  MAX_ORDER_QUANTITY,
  stockStatus,
  withStock,
  parseStockInput,
  parseOrderQuantity,
};
