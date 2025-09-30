// // @ts-check
// import { join } from "path";
// import { readFileSync } from "fs";
// import express from "express";
// import serveStatic from "serve-static";
// import cors from "cors";

// // Route imports
// import slotsmanager from "./routes/slotsmanager.js";
// import bookifyRouter from "./routes/Extension_Apis/bookifyen.js";
// import servicesRouter from "./routes/services.js";
// import officemanager from "./routes/officemanager.js"

// // Shopify and service imports
// import shopify from "./shopify.js";
// import bodyParser from "body-parser";
// import productCreator from "./product-creator.js";
// import PrivacyWebhookHandlers from "./privacy.js";
// import db from "./models/index.js";

// const app = express();

// // CORS Configuration
// app.use(cors({
//   origin: [
//     'https://admin.shopify.com',
//     'https://*.shopify.com',
//     /\.shopify\.com$/,
//     'http://localhost:5173', // local dev
//   ],
//   credentials: true,
//   methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
//   allowedHeaders: ['Content-Type', 'Authorization', 'X-Shopify-Access-Token']
// }));

// // Body parser setup
// app.use(
//   "/api/webhooks",
//   bodyParser.raw({ type: "application/json" })
// );
// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));

// // Static files configuration
// const STATIC_PATH = process.env.NODE_ENV === "production"
//   ? `${process.cwd()}/frontend/dist`
//   : `${process.cwd()}/frontend/`;

// // ========================================
// // 🔥 CRITICAL: Auth routes MUST come BEFORE validation middleware
// // ========================================

// // 1. Shopify authentication routes (NO validation needed)
// app.get(shopify.config.auth.path, shopify.auth.begin());

// app.get(
//   shopify.config.auth.callbackPath,
//   shopify.auth.callback(), 
//   shopify.redirectToShopifyOrAppRoot()
// );

// // 2. Shopify webhook handling (NO validation needed - has own verification)
// app.post(
//   shopify.config.webhooks.path,
//   shopify.processWebhooks({ webhookHandlers: PrivacyWebhookHandlers })
// );

// // 3. Public API routes (NO authentication required)
// app.use("/apps/customBookify", bookifyRouter); // Public extension endpoint

// // ========================================
// // 🔥 Protected API routes - Add validation HERE
// // ========================================
// app.use("/api/*", shopify.validateAuthenticatedSession());

// // 4. Protected API routes (require Shopify authentication)
// app.use("/api/officetiming", officemanager);
// app.use("/api/slotsmanager", slotsmanager);
// app.use("/api/services", servicesRouter);

// // Product count endpoint
// app.get("/api/products/count", async (_req, res) => {
//   try {
//     const client = new shopify.api.clients.Graphql({
//       session: res.locals.shopify.session,
//     });

//     const countData = await client.request(`
//       query shopifyProductCount {
//         productsCount {
//           count
//         }
//       }
//     `);

//     res.status(200).send({ count: countData.data.productsCount.count });
//   } catch (error) {
//     console.error("Failed to fetch product count:", error);
//     res.status(500).send({ error: "Failed to fetch product count" });
//   }
// });

// // Product creation endpoint
// app.post("/api/products", async (_req, res) => {
//   try {
//     await productCreator(res.locals.shopify.session);
//     res.status(200).send({ success: true });
//   } catch (error) {
//     console.error(`Failed to create products: ${error}`);
//     res.status(500).send({ 
//       success: false, 
//       error: error
//     });
//   }
// });

// // ========================================
// // Static file serving and SPA
// // ========================================
// app.use(shopify.cspHeaders());
// app.use(serveStatic(STATIC_PATH, { index: false }));

// // Catch-all route for SPA
// app.use("/*", shopify.ensureInstalledOnShop(), async (_req, res) => {
//   try {
//     const indexHtml = readFileSync(join(STATIC_PATH, "index.html"))
//       .toString()
//       .replace("%VITE_SHOPIFY_API_KEY%", process.env.SHOPIFY_API_KEY || "");
    
//     res.status(200)
//        .set("Content-Type", "text/html")
//        .send(indexHtml);
//   } catch (error) {
//     console.error("Failed to serve index.html:", error);
//     res.status(500).send("Server Error");
//   }
// });

// async function startServer() {
//   try {
//     await db.sequelize.authenticate();
//     await db.sequelize.sync({ alter: true });
//     console.log("Postgres + Sequelize connected and synced");
//     console.log('BACKEND_SERVER_PORT:', process.env.BACKEND_SERVER_PORT);
//     console.log('PORT:', process.env.PORT);

//     // Start server
//     const PORT = process.env.PORT || 3000;
    
//     app.listen(PORT, () => {
//       console.log(`Backend server running on http://localhost:${PORT}`);
//     });
//   } catch (error) {
//     console.error("Failed to start server:", error);
//     process.exit(1);
//   }
// }

// startServer();

import { join } from "path";
import { readFileSync } from "fs";
import express from "express";
import serveStatic from "serve-static";
import cors from "cors";
import cookieParser from "cookie-parser";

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
import { handleAppBridgeAuth } from "./middleware/auth.js";

const app = express();

// ========================================
// CORS Configuration
// ========================================
app.use(cors({
  origin: [
    'https://admin.shopify.com',
    'https://bookify-itsh.onrender.com',
  ].filter(Boolean),
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type', 
    'Authorization', 
    'X-Requested-With',
    'X-Shopify-Access-Token',
    'X-Shopify-Shop-Domain',
    'X-Shopify-API-Version'
  ]
}));

app.options('*', cors());

// ========================================
// Essential middleware
// ========================================
app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Enhanced debug middleware
app.use((req, res, next) => {
  if (req.path.startsWith('/api/') && !req.path.includes('/auth') && !req.path.includes('/webhooks')) {
    console.log('🔍 API Request Debug:', {
      method: req.method,
      path: req.path,
      headers: {
        authorization: req.headers.authorization ? `Bearer ${req.headers.authorization.substring(0, 20)}...` : 'Missing',
        origin: req.headers.origin,
        cookie: req.headers.cookie ? 'Present' : 'Missing'
      },
      query: req.query,
      shop: req.query.shop
    });
  }
  next();
});

// Body parser for webhooks
app.use(
  "/api/webhooks",
  bodyParser.raw({ type: "application/json" })
);

// Static files configuration
const STATIC_PATH = process.env.NODE_ENV === "production"
  ? `${process.cwd()}/frontend/dist`
  : `${process.cwd()}/frontend/`;

// ========================================
// ROUTE ORDER & AUTHENTICATION
// ========================================

// 1. HEALTH CHECK (Public)
app.get("/health", (req, res) => {
  res.status(200).json({ 
    status: "OK", 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    shop: req.query.shop || 'No shop parameter'
  });
});

// 2. PUBLIC ROUTES (No authentication)
app.use("/apps/customBookify", bookifyRouter);

// 3. SHOPIFY AUTHENTICATION ROUTES
app.get(shopify.config.auth.path, shopify.auth.begin());
app.get(
  shopify.config.auth.callbackPath,
  shopify.auth.callback(),
  shopify.redirectToShopifyOrAppRoot()
);

// 4. WEBHOOKS
app.post(
  shopify.config.webhooks.path,
  shopify.processWebhooks({ webhookHandlers: PrivacyWebhookHandlers })
);

// ========================================
// 🔥 CRITICAL FIX: Use Custom Auth Middleware
// ========================================

// Apply CSP headers
app.use(shopify.cspHeaders());

// Use our custom auth middleware that handles both App Bridge and regular sessions
app.use(handleAppBridgeAuth(shopify));

// Protected API routes
app.use("/api/officetiming", officemanager);
app.use("/api/slotsmanager", slotsmanager);
app.use("/api/services", servicesRouter);

// Product count endpoint
app.get("/api/products/count", async (req, res) => {
  try {
    const session = res.locals.shopify?.session;
    
    if (!session) {
      return res.status(401).json({ error: 'No session found' });
    }

    console.log('📦 Product count request for shop:', session.shop);
    
    // Your product count logic here
    res.status(200).send({ count: 0 });
  } catch (error) {
    console.error("Failed to fetch product count:", error);
    res.status(500).send({ error: "Failed to fetch product count" });
  }
});

// Product creation endpoint
app.post("/api/products", async (req, res) => {
  try {
    const session = res.locals.shopify?.session;
    
    if (!session) {
      return res.status(401).json({ error: 'No session found' });
    }

    await productCreator(session);
    res.status(200).send({ success: true });
  } catch (error) {
    console.error(`Failed to create products: ${error}`);
    res.status(500).send({ success: false });
  }
});

// ========================================
// Exit Iframe Route (Critical for Embedded Apps)
// ========================================
app.get("/exitiframe", (req, res) => {
  const shop = req.query.shop;
  const host = req.query.host;
  
  console.log('🚪 Exit iframe requested for shop:', shop);
  
  if (shop && host) {
    res.redirect(`/api/auth?shop=${shop}&host=${host}`);
  } else {
    res.status(400).send('Missing shop or host parameters');
  }
});

// ========================================
// Static file serving and SPA
// ========================================
app.use(serveStatic(STATIC_PATH, { index: false }));

// Catch-all route for SPA
app.use("/*", async (req, res, next) => {
  try {
    console.log('🏠 SPA Route:', {
      path: req.path,
      shop: req.query.shop,
      host: req.query.host
    });

    // Use ensureInstalledOnShop for the main app
    shopify.ensureInstalledOnShop()(req, res, (err) => {
      if (err) {
        console.error('SPA auth error:', err.message);
        return res.status(401).send(`
          <html>
            <body style="font-family: Arial, sans-serif; padding: 20px;">
              <h2>Authentication Required</h2>
              <p>Please ensure you're accessing this app through Shopify Admin.</p>
              <p><a href="https://${req.query.shop}/admin/apps">Open in Shopify Admin</a></p>
            </body>
          </html>
        `);
      }

      // Serve the SPA
      try {
        const indexHtml = readFileSync(join(STATIC_PATH, "index.html"))
          .toString()
          .replace("%VITE_SHOPIFY_API_KEY%", process.env.SHOPIFY_API_KEY || "");
        
        res.status(200)
           .set("Content-Type", "text/html")
           .send(indexHtml);
      } catch (error) {
        console.error("Failed to serve index.html:", error);
        next(error);
      }
    });
  } catch (error) {
    console.error("SPA route error:", error);
    next(error);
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