const express = require("express");
const createError = require("http-errors");
const { ObjectId } = require("mongodb");
const { getCollections } = require("../db");
const { asyncHandler } = require("../middleware/errors");
const { withStock, parseOrderQuantity } = require("../stock");

// Most different books one cart checkout may contain.
const MAX_CART_LINES = 30;

// [{ bookId, quantity }] -> [{ _id, quantity }] with duplicate books merged.
function parseCartItems(items) {
  if (!Array.isArray(items) || items.length === 0) throw createError(400, "Your cart is empty");
  if (items.length > MAX_CART_LINES) throw createError(400, `A cart can hold at most ${MAX_CART_LINES} different books`);

  const merged = new Map();
  for (const item of items) {
    const id = String(item?.bookId ?? "");
    if (!ObjectId.isValid(id)) throw createError(400, "Invalid book id in cart");
    merged.set(id, (merged.get(id) || 0) + Number(item?.quantity ?? 1));
  }
  return [...merged].map(([id, quantity]) => ({ _id: new ObjectId(id), quantity: parseOrderQuantity(quantity) }));
}

function createOrderRouter({ verifyJWT }) {
  const router = express.Router();

  // Cart checkout: takes every line out of stock (never below zero) and records one order.
  // If any line can't be fulfilled, the lines already taken are put back and nothing is ordered.
  // No payment is taken; the order is stored with status "confirmed".
  router.post(
    "/checkout",
    verifyJWT,
    asyncHandler(async (req, res) => {
      const lines = parseCartItems(req.body?.items);
      const { books, orders } = getCollections();
      const taken = [];

      const putBack = () =>
        Promise.all(taken.map(({ _id, quantity }) => books.updateOne({ _id }, { $inc: { "stock.quantity": quantity } })));

      try {
        for (const line of lines) {
          const book = await books.findOneAndUpdate(
            { _id: line._id, "stock.quantity": { $gte: line.quantity } },
            { $inc: { "stock.quantity": -line.quantity } },
            { returnDocument: "after", projection: { description: 0 } }
          );
          if (!book) {
            const current = await books.findOne({ _id: line._id }, { projection: { title: 1, stock: 1 } });
            if (!current) throw createError(404, "A book in your cart is no longer available");
            const left = withStock(current).stock.quantity;
            throw createError(
              409,
              left > 0
                ? `Only ${left} cop${left === 1 ? "y" : "ies"} of "${current.title}" left in stock`
                : `"${current.title}" is out of stock`
            );
          }
          taken.push({ ...line, book });
        }
      } catch (error) {
        await putBack();
        throw error;
      }

      const items = taken.map(({ _id, quantity, book }) => {
        const unitPrice = Number(book.price) || 0;
        return { bookId: _id, title: book.title, quantity, unitPrice, total: Math.round(unitPrice * quantity * 100) / 100 };
      });
      const order = {
        email: String(req.decoded.email).toLowerCase(),
        items,
        quantity: items.reduce((sum, item) => sum + item.quantity, 0),
        total: Math.round(items.reduce((sum, item) => sum + item.total, 0) * 100) / 100,
        status: "confirmed",
        createdAt: new Date(),
      };
      const { insertedId } = await orders.insertOne(order);

      res.status(201).json({
        order: { _id: insertedId, ...order },
        stock: Object.fromEntries(taken.map(({ _id, book }) => [String(_id), withStock(book).stock])),
      });
    })
  );

  return router;
}

module.exports = { createOrderRouter };
