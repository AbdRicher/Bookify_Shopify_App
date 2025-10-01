// debugSession.js
export function debugSession(req, res, next) {
  console.log("===== SESSION DEBUG =====");
  console.log("URL:", req.originalUrl);
  console.log("Method:", req.method);
  console.log("Headers:", req.headers);

  if (req.shopify) {
    console.log("Shopify Session:", req.shopify.session);
  } else {
    console.log("No req.shopify found!");
  }

  console.log("=========================");
  next();
}
