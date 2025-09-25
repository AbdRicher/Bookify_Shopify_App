// routes/webhooks/index.js
import express from "express";
import crypto from "crypto";
import db from "../../models/index.js";

const { Booking } = db;
const router = express.Router();

const SHOPIFY_API_SECRET = "f63f0e5c63bd6759662449a17efbbfce";

// HMAC verification
const verifyShopifyWebhook = (req) => {
  const hmac = req.headers["x-shopify-hmac-sha256"];
  const body = req.body.toString("utf8"); // raw buffer
  const generatedHash = crypto
    .createHmac("sha256", SHOPIFY_API_SECRET)
    .update(body, "utf8")
    .digest("base64");

  return crypto.timingSafeEqual(Buffer.from(hmac), Buffer.from(generatedHash));
};

// Handle orders/create webhook
router.post("/orders/create", async (req, res) => {
  console.log("👉 ORDERS_CREATE webhook hit");

  if (!verifyShopifyWebhook(req)) {
    console.warn("Webhook HMAC verification failed");
    return res.status(401).send("Unauthorized");
  }

  try {
    const payload = JSON.parse(req.body.toString("utf8"));
    console.log("✅ Webhook verified. Payload:", payload);

    // Example booking update
    const lineItems = payload.line_items || [];
    for (const item of lineItems) {
      if (item.sku && item.sku.startsWith("BOOK-")) {
        const bookingId = item.sku.replace("BOOK-", "");
        await Booking.update(
          { status: "confirmed" },
          { where: { id: bookingId } }
        );
        console.log(`Booking ${bookingId} confirmed`);
      }
    }

    res.status(200).send("Webhook handled");
  } catch (err) {
    console.error("Error handling webhook:", err);
    res.status(500).send("Error processing webhook");
  }
});

// ✅ Add orders/fulfilled webhook
router.post("/orders/fulfilled", async (req, res) => {
  console.log("👉 ORDERS_FULFILLED webhook hit");

  if (!verifyShopifyWebhook(req)) {
    console.warn("Webhook HMAC verification failed");
    return res.status(401).send("Unauthorized");
  }

  try {
    const payload = JSON.parse(req.body.toString("utf8"));
    console.log("✅ Fulfilled Webhook verified. Payload:", payload);

    // Example: mark booking as completed
    const lineItems = payload.line_items || [];
    for (const item of lineItems) {
      if (item.sku && item.sku.startsWith("BOOK-")) {
        const bookingId = item.sku.replace("BOOK-", "");
        await Booking.update(
          { status: "completed" },
          { where: { id: bookingId } }
        );
        console.log(`Booking ${bookingId} marked as completed`);
      }
    }

    res.status(200).send("Fulfilled webhook handled");
  } catch (err) {
    console.error("Error handling fulfilled webhook:", err);
    res.status(500).send("Error processing fulfilled webhook");
  }
});

export default router;
