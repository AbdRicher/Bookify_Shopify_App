import { getSessionToken } from "@shopify/app-bridge-utils";
import { Redirect } from "@shopify/app-bridge/actions";

export function useAuthenticatedFetch() {
  return async (uri, options = {}) => {
    // Get App Bridge instance from global
    const app = window.__SHOPIFY_APP_BRIDGE__;
    
    if (!app) {
      console.error("App Bridge not initialized");
      throw new Error("App Bridge not available");
    }

    try {
      // Get session token from App Bridge
      const token = await getSessionToken(app);
      
      // Add authorization header
      const headers = {
        ...options.headers,
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      };

      // Make the fetch request
      const response = await fetch(uri, {
        ...options,
        headers,
      });

      // Check for reauthorization headers
      await checkHeadersForReauthorization(response.headers, app);

      return response;
    } catch (error) {
      console.error("Authenticated fetch failed:", error);
      throw error;
    }
  };
}

async function checkHeadersForReauthorization(headers, app) {
  if (!headers) return;
  
  try {
    if (headers.get("X-Shopify-API-Request-Failure-Reauthorize") === "1") {
      const authUrlHeader =
        headers.get("X-Shopify-API-Request-Failure-Reauthorize-Url") || "/api/auth";
      
      const redirect = Redirect.create(app);
      const authUrl = authUrlHeader.startsWith("/")
        ? `https://${window.location.host}${authUrlHeader}`
        : authUrlHeader;
      
      redirect.dispatch(Redirect.Action.REMOTE, authUrl);
    }
  } catch (e) {
    console.warn("checkHeadersForReauthorization error:", e);
  }
}