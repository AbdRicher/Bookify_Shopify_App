// verifyShopifySession.js
import jwt from "jsonwebtoken";

/**
 * Express middleware to validate Shopify session for embedded apps.
 * Accepts:
 *  - Authorization: Bearer <session-token> (recommended)
 *  - OR existing server-side session (req.session.shop)
 *
 * If missing/invalid session:
 *  - For XHR/JSON requests, respond 403 + App Bridge reauth headers
 *  - For normal navigation, redirect to /api/auth?shop=...
 */
export default function verifyShopifySession(req, res, next) {
  // 1) Try Authorization header first (session token from getSessionToken)
  const authHeader = req.headers.authorization || "";
  if (authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice("Bearer ".length);
    try {
      const payload = jwt.verify(token, process.env.SHOPIFY_API_SECRET, { algorithms: ["HS256"] });
      // Optionally validate audience (aud) equals your API key
      // if (payload.aud !== process.env.VITE_SHOPIFY_API_KEY) { throw new Error("Invalid aud"); }

      // payload.dest typically contains the shop domain (e.g. https://your-shop.myshopify.com)
      req.shop = payload.dest || payload.sub || payload.shop;
      return next();
    } catch (err) {
      console.warn("Invalid Shopify session token:", err.message || err);
      // fall through to fallback check below
    }
  }

  // 2) Fallback: check server-side session (if you still use cookie sessions)
  if (req.session && (req.session.shop || req.session.shopDomain)) {
    req.shop = req.session.shop || req.session.shopDomain;
    return next();
  }

  // 3) No valid session -> handle reauth
  const shopQuery = req.query.shop || req.body.shop || req.headers["x-shopify-shop-domain"];
  const reauthUrl = `/api/auth${shopQuery ? `?shop=${encodeURIComponent(shopQuery)}` : ""}`;

  // Detect XHR/JSON requests: prefer App Bridge header-based reauth for them
  const accept = (req.headers.accept || "").toLowerCase();
  const contentType = (req.headers["content-type"] || "").toLowerCase();
  const isJsonRequest = accept.includes("application/json") || req.xhr || contentType.includes("application/json");

  if (isJsonRequest) {
    // Tell App Bridge to reauthorize (it will redirect top-level)
    res.set("X-Shopify-API-Request-Failure-Reauthorize", "1");
    res.set("X-Shopify-API-Request-Failure-Reauthorize-Url", reauthUrl);
    return res.status(403).json({ error: "Session not valid, reauthorize required", reauthUrl });
  }

  // For navigations, redirect to the OAuth start
  return res.redirect(reauthUrl);
}
