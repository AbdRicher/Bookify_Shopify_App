// middleware/auth.js
export function handleAppBridgeAuth(shopify) {
  return async (req, res, next) => {
    // Skip auth for public routes
    if (req.path.startsWith('/apps/') || req.path === '/health') {
      return next();
    }

    // Skip auth for auth routes themselves
    if (req.path.startsWith('/api/auth')) {
      return next();
    }

    // Skip auth for webhooks
    if (req.path.startsWith('/api/webhooks')) {
      return next();
    }

    console.log('🔐 Auth Middleware:', {
      path: req.path,
      hasAuthHeader: !!req.headers.authorization,
      method: req.method
    });

    // For API routes with Authorization header (App Bridge)
    if (req.path.startsWith('/api/') && req.headers.authorization) {
      try {
        // Let the shopify middleware handle App Bridge tokens
        return shopify.validateAuthenticatedSession()(req, res, next);
      } catch (error) {
        console.log('❌ App Bridge auth failed:', error.message);
        return res.status(401).json({
          error: 'Authentication failed',
          message: 'Please refresh the app'
        });
      }
    }

    // For all other routes (SPA, etc.)
    return shopify.ensureInstalledOnShop()(req, res, next);
  };
}