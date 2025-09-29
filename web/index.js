// @ts-check
import { join } from "path";
import { readFileSync } from "fs";
import express from "express";
import serveStatic from "serve-static";
import cors from "cors";
import cookieParser from "cookie-parser";
import session from "express-session";

// Route imports
import slotsmanager from "./routes/slotsmanager.js";
import bookifyRouter from "./routes/Extension_Apis/bookifyen.js";
import servicesRouter from "./routes/services.js";
import officemanager from "./routes/officemanager.js"

// Shopify and service imports
import shopify from "./shopify.js";
import bodyParser from "body-parser";
import productCreator from "./product-creator.js";
import PrivacyWebhookHandlers from "./privacy.js";
import db from "./models/index.js";

const app = express();

// CORS configuration for embedded apps
app.use(cors({
  origin: [
    /.*\.shopify\.com$/,
    /.*\.onrender\.com$/,
    'http://localhost:3000',
    'https://localhost:3000'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// Cookie parser middleware
app.use(cookieParser());

// Session configuration for embedded apps
app.use(session({
  secret: process.env.SHOPIFY_API_SECRET || 'your-session-secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
  }
}));

// Set security headers for embedded apps
app.use((req, res, next) => {
  // Allow embedding in Shopify admin
  res.setHeader('X-Frame-Options', 'ALLOWALL');
  res.setHeader('Content-Security-Policy', "frame-ancestors https://*.shopify.com https://admin.shopify.com");
  
  // Set SameSite cookie policy for embedded apps
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Set-Cookie', 'SameSite=None; Secure');
  }
  
  next();
});

// Raw body middleware only for webhooks
app.use(
  "/api/webhooks",
  bodyParser.raw({ type: "application/json" }),
);

// Regular body parsing for other routes
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files configuration
const STATIC_PATH = process.env.NODE_ENV === "production" 
  ? `${process.cwd()}/frontend/dist` 
  : `${process.cwd()}/frontend/`;

// Shopify authentication routes (must come first)
app.get(shopify.config.auth.path, shopify.auth.begin());
app.get(
  shopify.config.auth.callbackPath,
  shopify.auth.callback(),
  shopify.redirectToShopifyOrAppRoot()
);

// Exit iframe route for embedded app issues
app.get("/exitiframe", async (req, res) => {
  const shopParam = req.query.shop;
  
  // Type guard to ensure shop is a string
  if (!shopParam || typeof shopParam !== 'string') {
    return res.status(400).send('Invalid shop parameter');
  }
  
  const shop = shopify.api.utils.sanitizeShop(shopParam);
  
  if (!shop) {
    return res.status(400).send('Invalid shop domain');
  }
  
  const redirectUrl = `https://${shop}/admin/apps`;
  
  res.send(`
    <!DOCTYPE html>
    <html>
      <head>
        <script>
          window.top.location.href = "${redirectUrl}";
        </script>
      </head>
      <body>
        <p>Redirecting...</p>
      </body>
    </html>
  `);
});

// Shopify webhook handling
app.post(
  shopify.config.webhooks.path,
  shopify.processWebhooks({ webhookHandlers: PrivacyWebhookHandlers })
);

// Test route to verify public access works
app.get("/api/test", (req, res) => {
  console.log("Test route accessed successfully");
  res.json({ message: "Public API test successful", timestamp: new Date().toISOString() });
});

// Public API Routes (no authentication required) - Add logging
app.use("/api/officetiming", (req, res, next) => {
  console.log("Accessing /api/officetiming");
  next();
}, officemanager);

app.use("/api/slotsmanager", (req, res, next) => {
  console.log("Accessing /api/slotsmanager");
  next();
}, slotsmanager);

app.use("/api/services", (req, res, next) => {
  console.log("Accessing /api/services - should be public");
  next();
}, servicesRouter);

app.use("/apps/customBookify", (req, res, next) => {
  console.log("Accessing /apps/customBookify");
  next();
}, bookifyRouter);

// Protected API routes with exclusions
app.use("/api/*", (req, res, next) => {
  // Define public API routes that don't need authentication
  const publicRoutes = [
    '/api/services',
    '/api/officetiming', 
    '/api/slotsmanager'
  ];
  
  // Check if the current path starts with any public route
  const isPublicRoute = publicRoutes.some(route => req.path.startsWith(route));
  
  if (isPublicRoute) {
    console.log(`Public route accessed: ${req.path} - skipping auth`);
    return next();
  }
  
  console.log(`Protected route accessed: ${req.path} - requiring auth`);
  return shopify.validateAuthenticatedSession()(req, res, next);
});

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
    res.status(500).send({ success: false, error: error });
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