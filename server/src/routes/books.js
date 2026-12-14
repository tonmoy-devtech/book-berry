const express = require("express");
const createError = require("http-errors");
const { ObjectId } = require("mongodb");
const { getCollections } = require("../db");
const { asyncHandler } = require("../middleware/errors");
const { withStock, parseStockInput, parseOrderQuantity } = require("../stock");

const BOOK_FIELDS = ["title", "subject", "author", "pages", "price", "language", "description", "image_url"];
const NUMERIC_FIELDS = ["pages", "price"];

function parseId(id) {
  if (!ObjectId.isValid(id)) throw createError(400, "Invalid book id");
  return new ObjectId(id);
}

// Keep only known book fields; the forms send numbers as strings, store them as numbers.
function pickBookFields(body = {}) {
  const book = {};
  for (const field of BOOK_FIELDS) {
    if (body[field] === undefined) continue;
    let value = body[field];
    if (NUMERIC_FIELDS.includes(field) && value !== "" && !Number.isNaN(Number(value))) {
      value = Number(value);
    } else if (typeof value === "string") {
      value = value.trim();
    }
    book[field] = value;
  }
  if (body.stock !== undefined) book.stock = parseStockInput(body.stock);
  return book;
}

function createBookRouter({ verifyJWT, verifyAdmin }) {
  const router = express.Router();

  // List view: everything except the long description (only the details page needs it).
  // `?full=true` returns complete documents.
  router.get(
    "/",
    asyncHandler(async (req, res) => {
      const { books } = getCollections();
      const projection = req.query.full === "true" ? {} : { description: 0 };
      // Browsers always revalidate (unchanged lists come back as 304 via ETag). A shared CDN
      // (Vercel) may answer from its cache for 15 s and keep serving a stale copy while it
      // refreshes in the background, so most visitors never wait for the database.
      res.set("Cache-Control", "public, max-age=0, s-maxage=15, stale-while-revalidate=300");
      res.json((await books.find({}, { projection }).toArray()).map(withStock));
    })
  );

  router.get(
    "/:id",
    asyncHandler(async (req, res) => {
      const { books } = getCollections();
      const book = await books.findOne({ _id: parseId(req.params.id) });
      if (!book) throw createError(404, "Book not found");
      res.set("Cache-Control", "no-cache");
      res.json(withStock(book));
    })
  );

  router.post(
    "/",
    verifyJWT,
    verifyAdmin,
    asyncHandler(async (req, res) => {
      const book = pickBookFields(req.body);
      if (!book.title) throw createError(400, "Book title is required");

      const { books } = getCollections();
      const result = await books.insertOne(book);
      res.status(201).json(result);
    })
  );

  router.patch(
    "/:id",
    verifyJWT,
    verifyAdmin,
    asyncHandler(async (req, res) => {
      const _id = parseId(req.params.id);
      const updates = pickBookFields(req.body);
      if (!Object.keys(updates).length) throw createError(400, "Nothing to update");

      const { books } = getCollections();
      const result = await books.updateOne({ _id }, { $set: updates });
      if (!result.matchedCount) throw createError(404, "Book not found");
      res.json(result);
    })
  );

  // Buy now: takes copies out of stock atomically (never below zero) and records the order.
  // No payment is taken; the order is stored with status "confirmed".
  router.post(
    "/:id/purchase",
    verifyJWT,
    asyncHandler(async (req, res) => {
      const _id = parseId(req.params.id);
      const quantity = parseOrderQuantity(req.body?.quantity);
      const { books, orders } = getCollections();

      const book = await books.findOneAndUpdate(
        { _id, "stock.quantity": { $gte: quantity } },
        { $inc: { "stock.quantity": -quantity } },
        { returnDocument: "after" }
      );

      if (!book) {
        const current = await books.findOne({ _id }, { projection: { stock: 1 } });
        if (!current) throw createError(404, "Book not found");
        const left = withStock(current).stock.quantity;
        throw createError(409, left > 0 ? `Only ${left} cop${left === 1 ? "y" : "ies"} left in stock` : "This book is out of stock");
      }

      const unitPrice = Number(book.price) || 0;
      const order = {
        email: String(req.decoded.email).toLowerCase(),
        bookId: _id,
        title: book.title,
        quantity,
        unitPrice,
        total: Math.round(unitPrice * quantity * 100) / 100,
        status: "confirmed",
        createdAt: new Date(),
      };
      const { insertedId } = await orders.insertOne(order);

      res.status(201).json({ order: { _id: insertedId, ...order }, stock: withStock(book).stock });
    })
  );

  router.delete(
    "/:id",
    verifyJWT,
    verifyAdmin,
    asyncHandler(async (req, res) => {
      const { books } = getCollections();
      const result = await books.deleteOne({ _id: parseId(req.params.id) });
      if (!result.deletedCount) throw createError(404, "Book not found");
      res.json(result);
    })
  );

  return router;
}

module.exports = { createBookRouter };
