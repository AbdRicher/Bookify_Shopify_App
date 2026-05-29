// @ts-check
import { join } from "path";
import { readFileSync } from "fs";
import express from "express";
import serveStatic from "serve-static";
import cors from "cors";
import { ensureProxyProductExists } from "./helperfunctions/productcreation.js";
// Route imports
import slotsmanager from "./routes/slotsmanager.js";
import bookifyRouter from "./routes/Extension_Apis/bookifyen.js";
import servicesRouter from "./routes/services.js";
import officemanager from "./routes/officemanager.js";
import plansRouter from "./routes/plans.js";

// Shopify and service imports
import shopify from "./shopify.js";
import bodyParser from "body-parser";
import productCreator from "./product-creator.js";
import PrivacyWebhookHandlers from "./privacy.js";
import db from "./models/index.js";
import "dotenv/config";
const app = express();

// CORS Configuration - MUST be before routes
app.use(
  cors({
    origin: true,
    credentials: true,
  }),
);

// Body parser setup
app.post(
  "/api/webhooks",
  shopify.processWebhooks({ webhookHandlers: PrivacyWebhookHandlers })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files configuration
const STATIC_PATH =
  process.env.NODE_ENV === "production"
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
  async (req, res, next) => {
    try {
      console.log(
        "OAuth callback received. Setting up post-installation tasks...",
      );
      // 2. The session is now available in res.locals
      const session = res.locals.shopify.session;

      console.log("OAuth complete! Creating product for:", session.shop);

      // 3. Register webhooks explicitly
      await shopify.api.webhooks.register({ session });

      // 4. Create your proxy product
      await ensureProxyProductExists(session);
    } catch (error) {
      console.error("Error during post-installation setup:", error);
    }

    // 5. Pass control to the final redirect
    next();
  },
  shopify.redirectToShopifyOrAppRoot(),
);

// 2. Shopify webhook handling (NO validation needed)
app.post(
  shopify.config.webhooks.path,
  shopify.processWebhooks({ webhookHandlers: PrivacyWebhookHandlers }),
);

// 3. Public API routes (NO authentication required)
app.use("/apps/customBookify", bookifyRouter);

// ========================================
// 🔥 Protected API routes - Require authentication
// ========================================

// Apply authentication middleware to all /api/* routes
app.use("/api/*", shopify.validateAuthenticatedSession());

app.use(
  "/api/officetiming",
  shopify.validateAuthenticatedSession(),
  officemanager,
);
app.use(
  "/api/slotsmanager",
  shopify.validateAuthenticatedSession(),
  slotsmanager,
);
app.use(
  "/api/services",
  shopify.validateAuthenticatedSession(),
  servicesRouter,
);

app.use("/api/plans", shopify.validateAuthenticatedSession(), plansRouter);

// Product count endpoint
app.get(
  "/api/products/count",
  shopify.validateAuthenticatedSession(),
  async (_req, res) => {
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
  },
);

// Product creation endpoint
app.post(
  "/api/products",
  shopify.validateAuthenticatedSession(),
  async (_req, res) => {
    try {
      await productCreator(res.locals.shopify.session);
      res.status(200).send({ success: true });
    } catch (error) {
      console.error(`Failed to create products: ${error}`);
      res.status(500).send({
        success: false,
        error: error,
      });
    }
  },
);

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

    res.status(200).set("Content-Type", "text/html").send(indexHtml);
  } catch (error) {
    console.error("Failed to serve index.html:", error);
    res.status(500).send("Server Error");
  }
});

async function startServer() {
  try {
    await db.sequelize.authenticate();
    await db.sequelize.sync({ alter: true });
    console.log("Postgres + Sequelize connected and synced");

    const PORT = process.env.PORT || 3000;

    app.listen(PORT, () => {
      console.log(`Backend server running on http://localhost:${PORT}`);
      console.log("DB that is connected ", db.sequelize.getDatabaseName());
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();
