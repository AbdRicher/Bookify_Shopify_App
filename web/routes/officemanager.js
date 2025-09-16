import express from "express";
import OfficeTiming from "../models/Officetiming.js";
import Store from "../models/Store.js";
import shopify from "../shopify.js";

const router = express.Router();

router.post("/", shopify.validateAuthenticatedSession(), async (req, res) => {
  try {
    console.log("Api hits /api/officetiming/");
    const timings = req.body.data; // expect array of objects
    const session = res.locals.shopify.session;

    if (!session?.shop) {
      return res
        .status(401)
        .json({ error: "Unauthorized: missing shop session" });
    }

    const storeName = session.shop; // e.g. mystore.myshopify.com

    // 🔹 Ensure shop exists in Store table
    const [store, created] = await Store.findOrCreate({
      where: { storeName }, // check by shopName
      defaults: {
        storeName,
        startTime: null,
        endTime: null,
      },
    });

    if (created) {
      console.log(`New store inserted: ${storeName}`);
    } else {
      console.log(`Store already exists: ${storeName}`);
    }

    const storedetails = await Store.findAll({ where: { storeName } });
    const storeId = storedetails[0].id;

   if (!Array.isArray(timings) || timings.length === 0) {
  return res.status(400).json({ error: "Invalid timings array" });
}

// Prepare records
const records = timings.map((t) => ({
  storeId,
  day: t.day,
  holiday: t.holiday || false,
  hasBreak: t.hasBreak || false,
  officeStart: t.officeHours?.start || null,
  officeEnd: t.officeHours?.end || null,
  breakStart: t.breakTime?.start || null,
  breakEnd: t.breakTime?.end || null,
}));

// Insert or update by (storeId, day)
const saved = await OfficeTiming.bulkCreate(records, {
  updateOnDuplicate: [
    "holiday",
    "hasBreak",
    "officeStart",
    "officeEnd",
    "breakStart",
    "breakEnd",
  ],
});

console.log("Office timings saved:", saved);
res.json({ success: true, saved });
  } catch (err) {
    console.log("Error saving office timings:", err);
    res.status(500).json({ error: "Server error", details: err.message });
  }
});

export default router;
