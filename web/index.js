// @ts-check
import { join } from "path";
import { readFileSync } from "fs";
import express from "express";
import serveStatic from "serve-static";
import cors from "cors";
// import Store from "./models/Store.js";
// Route imports
import slotsmanager from "./routes/slotsmanager.js";
import bookifyRouter from "./routes/Extension_Apis/bookifyen.js";
import servicesRouter from "./routes/services.js";
import officemanager from "./routes/officemanager.js"
// import bookingstatus from "./routes/bookingstatus.js"

// Shopify and service imports
import shopify from "./shopify.js";
import bodyParser from "body-parser";
import productCreator from "./product-creator.js";
import PrivacyWebhookHandlers from "./privacy.js";
import db from "./models/index.js";




const app = express();

// Middleware setup

  
// app.use(cors());
// backend server.js or index.js

app.use(cors({
  origin: [
    'https://admin.shopify.com',
    'https://*.shopify.com',
    /\.shopify\.com$/,
    'http://localhost:5173', // local dev
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Shopify-Access-Token']
}));


app.use(
  "/api/webhooks",
  bodyParser.raw({ type: "application/json" }),

);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// ✅ Raw body only for webhooks
// Static files configuration
const STATIC_PATH = process.env.NODE_ENV === "production"
? `${process.cwd()}/frontend/dist`
: `${process.cwd()}/frontend/`;

// API Routes
// ⚡ Use raw body for Shopify webhooks only

// app.use("/api/webhooks", webhooksRouter);
app.use("/api/officetiming",officemanager)
app.use("/api/slotsmanager",slotsmanager)
app.use("/api/services", servicesRouter); //shopify.validateAuthenticatedSession(),
app.use("/apps/customBookify", bookifyRouter);
// app.use("/api/bookingstatus",bookingstatus);

// Shopify authentication routes
app.get(shopify.config.auth.path, shopify.auth.begin());

 app.get(
  shopify.config.auth.callbackPath,
  shopify.auth.callback(), 
  shopify.redirectToShopifyOrAppRoot()

);


// Shopify webhook handling
app.post(
  shopify.config.webhooks.path,
  shopify.processWebhooks({ webhookHandlers: PrivacyWebhookHandlers })
);

// Protected API routes (require Shopify authentication)
app.use("/api/*", shopify.validateAuthenticatedSession());

// Product count endpoint
app.get("/api/products/count", async (_req, res) => {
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
app.post("/api/products", async (_req, res) => {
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

// Static file serving and CSP headers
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
    console.log("Postgres + Sequelize connected and synced");
    console.log('BACKEND_SERVER_PORT:', process.env.BACKEND_SERVER_PORT);
    console.log('PORT:', process.env.PORT);


    // Start server
    const PORT = process.env.PORT || 3000;
    
    app.listen(PORT, () => {
      console.log(`Backend server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();