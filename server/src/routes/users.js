const express = require("express");
const createError = require("http-errors");
const { getCollections } = require("../db");
const { asyncHandler } = require("../middleware/errors");

const PROFILE_FIELDS = ["name", "photoURL"];

function createUserRouter({ verifyFirebaseToken, verifyJWT, verifyAdmin, signAccessToken }, { adminEmails = [] } = {}) {
  const router = express.Router();

  const ensureOwnEmail = (paramEmail, tokenEmail) => {
    if (String(paramEmail).toLowerCase() !== tokenEmail) {
      throw createError(403, "You can only access your own account.");
    }
  };

  // Save (upsert) the signed-in user and issue the API access token.
  // Requires a Firebase ID token so a token can't be minted for someone else's email.
  router.put(
    "/:email",
    verifyFirebaseToken,
    asyncHandler(async (req, res) => {
      const email = req.firebaseUser.email;
      ensureOwnEmail(req.params.email, email);

      const profile = { email };
      for (const field of PROFILE_FIELDS) {
        const value = req.body?.[field];
        if (typeof value === "string" && value.trim()) profile[field] = value.trim();
      }

      // Emails listed in ADMIN_EMAILS are always admins; anyone else keeps the role stored in
      // the database ("user" for new accounts, or "admin" if it was set there by hand).
      const update = { $set: profile };
      if (adminEmails.includes(email)) update.$set.role = "admin";
      else update.$setOnInsert = { role: "user" };

      const { users } = getCollections();
      const saved = await users.findOneAndUpdate({ email }, update, {
        upsert: true,
        returnDocument: "after",
        projection: { role: 1 },
      });
      const role = saved?.role === "admin" ? "admin" : "user";

      res.status(200).json({ role, token: signAccessToken(email, role) });
    })
  );

  // Admins: every saved account (for the dashboard's Users page).
  router.get(
    "/",
    verifyJWT,
    verifyAdmin,
    asyncHandler(async (req, res) => {
      const { users } = getCollections();
      const list = await users
        .find({}, { projection: { email: 1, name: 1, photoURL: 1, role: 1 } })
        .sort({ email: 1 })
        .limit(1000)
        .toArray();
      res.set("Cache-Control", "no-store");
      res.json(list.map((u) => ({ ...u, role: u.role === "admin" || adminEmails.includes(u.email) ? "admin" : "user" })));
    })
  );

  router.get(
    "/:email",
    verifyJWT,
    asyncHandler(async (req, res) => {
      ensureOwnEmail(req.params.email, String(req.decoded.email).toLowerCase());

      const { users } = getCollections();
      const user = await users.findOne({ email: req.decoded.email });
      if (!user) throw createError(404, "User not found");
      res.json(user);
    })
  );

  return router;
}

module.exports = { createUserRouter };
