import express from "express";
import OfficeTiming from "../models/Officetiming.js";
import Store from "../models/Store.js";
import shopify from "../shopify.js";

const router = express.Router();

router.post("/", shopify.validateAuthenticatedSession(), async (req, res) => {
  try {
    const timings = req.body.data; // expect array of objects
    const session = res.locals.shopify.session;

    // console.log(timings)
    // console.log(session)


    if (!session?.shop) {
      return res
        .status(401)
        .json({ error: "Unauthorized: missing shop session" });
    }

    const storeName = session.shop; 

    // 🔹 Ensure shop exists in Store table
    const [store, created] = await Store.findOrCreate({
      where: { storeName },
      defaults: {
        storeName,
        startTime: null,
        endTime: null,
        productCreated: false, // add default if new store
      },
    });
    // console.log(store)
    // console.log(created)


    // if (created) {
      // console.log(`New store inserted: ${storeName}`);
    // } else {
      // console.log(`Store already exists: ${storeName}`);
    // }

   if (store.productCreated) {
  console.log("Product already created for current store:", storeName);
} else {
  // Create product
  const product = new shopify.api.rest.Product({ session });
  product.title = `${storeName} Product`;
  product.body_html = `<strong>This is a ${storeName} product.</strong>`;
  product.vendor = "Bookify";
  product.product_type = "Service";
  product.status = "draft"; // hidden

  await product.save({ update: true });
  // console.log("✅ Created product:", product);

  // 🆕 Save productId into DB
  store.productCreated = true;
  store.productId = product.id;  
  await store.save();
}

    // 🔹 Store timings
    const storedetails = await Store.findOne({ where: { storeName } });
    const storeId = storedetails.id;

    if (!Array.isArray(timings) || timings.length === 0) {
      return res.status(400).json({ error: "Invalid timings array" });
    }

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

    res.json({ success: true, saved });
  } catch (err) {
    console.log("❌ Error saving office timings:", err);
    res.status(500).json({ error: "Server error", details: err.message });
  }
});


export default router;
