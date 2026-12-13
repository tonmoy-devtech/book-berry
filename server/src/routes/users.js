const express = require("express");
const createError = require("http-errors");
const { getCollections } = require("../db");
const { asyncHandler } = require("../middleware/errors");

const PROFILE_FIELDS = ["name", "photoURL"];

function createUserRouter({ verifyFirebaseToken, verifyJWT, signAccessToken }) {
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

      const { users } = getCollections();
      const result = await users.updateOne({ email }, { $set: profile }, { upsert: true });

      res.status(200).json({ result, token: signAccessToken(email) });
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
