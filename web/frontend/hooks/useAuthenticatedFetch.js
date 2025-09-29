import { useAppBridge } from "@shopify/app-bridge-react";
import { getSessionToken } from "@shopify/app-bridge/utilities";

/**
 * A hook that returns an auth-aware fetch function.
 * Compatible with Shopify App Bridge 3.x and deployment environments
 */
export function useAuthenticatedFetch() {
  const app = useAppBridge();

  return async (uri, options = {}) => {
    try {
      // Get session token from App Bridge
      const token = await getSessionToken(app);
      
      // Prepare headers with authorization
      const headers = {
        "Content-Type": "application/json",
        ...options.headers,
        Authorization: `Bearer ${token}`,
      };

      // Make the authenticated request
      const response = await fetch(uri, {
        ...options,
        headers,
      });

      // Check for reauthorization requirements
      checkHeadersForReauthorization(response.headers, app);

      return response;
    } catch (error) {
      console.error("Authenticated fetch error:", error);
      
      // If it's a token error, try to redirect to auth
      if (error.message?.includes("token") || error.message?.includes("auth")) {
        redirectToAuth(app);
      }
      
      throw error;
    }
  };
}

/**
 * Check if reauthorization is needed based on response headers
 */
function checkHeadersForReauthorization(headers, app) {
  const reauthorizeHeader = headers.get("X-Shopify-API-Request-Failure-Reauthorize");
  
  if (reauthorizeHeader === "1") {
    const authUrlHeader = 
      headers.get("X-Shopify-API-Request-Failure-Reauthorize-Url") || 
      "/api/auth";

    redirectToAuth(app, authUrlHeader);
  }
}

/**
 * Redirect to authentication URL
 */
function redirectToAuth(app, authUrl = "/api/auth") {
  const normalizedUrl = authUrl.startsWith("/")
    ? `${window.location.origin}${authUrl}`
    : authUrl;

  // Use app bridge redirect for embedded apps
  if (app && window.top !== window.self) {
    // Embedded app - use App Bridge redirect
    app.dispatch({
      type: "APP::REDIRECT::REMOTE",
      payload: {
        url: normalizedUrl,
      },
    });
  } else {
    // Standalone app - use regular redirect
    window.location.href = normalizedUrl;
  }
}