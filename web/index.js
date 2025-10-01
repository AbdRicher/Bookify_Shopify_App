// @ts-check
import { join } from "path";
import { readFileSync } from "fs";
import express from "express";
import serveStatic from "serve-static";
import cors from "cors";

// Route imports
import slotsmanager from "./routes/slotsmanager.js";
import bookifyRouter from "./routes/Extension_Apis/bookifyen.js";
import servicesRouter from "./routes/services.js";
import officemanager from "./routes/officemanager.js";

// Shopify and service imports
import shopify from "./shopify.js";
import bodyParser from "body-parser";
import productCreator from "./product-creator.js";
import PrivacyWebhookHandlers from "./privacy.js";
import db from "./models/index.js";
import { debugSession } from "./middleware/debugSession.js";
const app = express();

// CORS Configuration - MUST be before routes
app.use(cors({
  origin: true,
  credentials: true
}));


// For Debug purpose to see why requests are failing
// --- Debugging helpers: place these VERY EARLY in your server file, BEFORE any shopify middleware ----
// app.use((req, res, next) => {
//   // log a short line for quick inspection
//   console.log(">>> EARLY INCOMING:", req.method, req.path);
//   // log the authorization header exactly as Node sees it
//   console.log(">>> EARLY AUTH HEADER:", req.headers.authorization || null);
//   // sample other forward headers
//   console.log(">>> FORWARDS:", {
//     host: req.headers.host,
//     "x-forwarded-host": req.headers["x-forwarded-host"] || null,
//     "x-forwarded-for": req.headers["x-forwarded-for"] || null,
//     origin: req.headers.origin || null,
//   });
//   next();
// });

// // Unprotected debug route (public) — place BEFORE any `app.use("/api/...", shopify.validateAuthenticatedSession(), ...)`
// app.post("/__public_debug_headers__", (req, res) => {
//   res.json({
//     ok: true,
//     path: req.path,
//     method: req.method,
//     receivedAuthorization: req.headers.authorization || null,
//     sampleHeaders: {
//       host: req.headers.host,
//       origin: req.headers.origin || null,
//       referer: req.headers.referer || null,
//       "x-forwarded-host": req.headers["x-forwarded-host"] || null,
//       "x-forwarded-for": req.headers["x-forwarded-for"] || null,
//     },
//     body: req.body || null,
//   });
// });












// Body parser setup
app.use(
  "/api/webhooks",
  bodyParser.raw({ type: "application/json" })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files configuration
const STATIC_PATH = process.env.NODE_ENV === "production"
  ? `${process.cwd()}/frontend/dist`
  : `${process.cwd()}/frontend/`;

// ========================================
// 🔥 CRITICAL: Route order matters!
// ========================================

// 1. Shopify authentication routes (NO validation needed)
app.get(shopify.config.auth.path, shopify.auth.begin());

app.get(
  shopify.config.auth.callbackPath,
  shopify.auth.callback(), 
  shopify.redirectToShopifyOrAppRoot()
);

// 2. Shopify webhook handling (NO validation needed)
app.post(
  shopify.config.webhooks.path,
  shopify.processWebhooks({ webhookHandlers: PrivacyWebhookHandlers })
);

// 3. Public API routes (NO authentication required)
app.use("/apps/customBookify", bookifyRouter);

// ========================================
// 🔥 Protected API routes - Require authentication
// ========================================

// Apply authentication middleware to all /api/* routes
app.use(
  "/api/*",
//   debugSession
// ,
  shopify.validateAuthenticatedSession(),
  // debugSession
);
// app.post("/api/debug/", shopify.validateAuthenticatedSession(), (req,res)=>{

// console.log("Debug API called", req.body);

// res.send({success:true, message:"Debug API called", data:req.body});

// });
app.use("/api/officetiming", shopify.validateAuthenticatedSession(), officemanager);
app.use("/api/slotsmanager", shopify.validateAuthenticatedSession(), slotsmanager);
app.use("/api/services", shopify.validateAuthenticatedSession(), servicesRouter);

// Product count endpoint
app.get("/api/products/count", shopify.validateAuthenticatedSession(), async (_req, res) => {
  try {
    const client = new shopify.api.clients.Graphql({
      session: res.locals.shopify.session,
    });

    const countData = await client.request(`
      query shopifyProductCount {
        productsCount {
          count
        }
      }
    `);

    res.status(200).send({ count: countData.data.productsCount.count });
  } catch (error) {
    console.error("Failed to fetch product count:", error);
    res.status(500).send({ error: "Failed to fetch product count" });
  }
});

// Product creation endpoint
app.post("/api/products", shopify.validateAuthenticatedSession(), async (_req, res) => {
  try {
    await productCreator(res.locals.shopify.session);
    res.status(200).send({ success: true });
  } catch (error) {
    console.error(`Failed to create products: ${error}`);
    res.status(500).send({ 
      success: false, 
      error: error
    });
  }
});

// ========================================
// Static file serving and SPA
// ========================================
app.use(shopify.cspHeaders());
app.use(serveStatic(STATIC_PATH, { index: false }));

// Catch-all route for SPA
app.use("/*", shopify.ensureInstalledOnShop(), async (_req, res) => {
  try {
    const indexHtml = readFileSync(join(STATIC_PATH, "index.html"))
      .toString()
      .replace("%VITE_SHOPIFY_API_KEY%", process.env.SHOPIFY_API_KEY || "");
    
    res.status(200)
       .set("Content-Type", "text/html")
       .send(indexHtml);
  } catch (error) {
    console.error("Failed to serve index.html:", error);
    res.status(500).send("Server Error");
  }
});

async function startServer() {
  try {
    await db.sequelize.authenticate();
    await db.sequelize.sync({ alter: true });
    console.log("✅ Postgres + Sequelize connected and synced");

    const PORT = process.env.PORT || 3000;
    
    app.listen(PORT, () => {
      console.log(`✅ Backend server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
}

startServer();