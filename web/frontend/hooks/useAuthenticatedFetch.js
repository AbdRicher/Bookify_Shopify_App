import { useAppBridge } from "@shopify/app-bridge-react";
import { getSessionToken } from "@shopify/app-bridge/utilities";
import { Redirect } from "@shopify/app-bridge/actions";

/**
 * A hook that returns an auth-aware fetch function.
 */
export function useAuthenticatedFetch() {
  const app = useAppBridge();
  
  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "https://bookify-itsh.onrender.com";

  return async (uri, options = {}) => {
    // 🔥 Check if App Bridge is available
    if (!app) {
      console.error("❌ App Bridge not initialized");
      throw new Error("App Bridge is not available. Make sure the app is loaded in Shopify Admin.");
    }

    try {
      // Convert relative URLs to absolute
      const fullUrl = uri.startsWith("http") ? uri : `${BACKEND_URL}${uri}`;
      console.log("🔐 Fetching:", fullUrl);

      // Get the session token from App Bridge
      const token = await getSessionToken(app);
      console.log("✅ Session token obtained");

      // Prepare headers with authorization
      const headers = {
        "Content-Type": "application/json",
        ...options.headers,
        Authorization: `Bearer ${token}`,
      };

      // Make the authenticated request
      const response = await fetch(fullUrl, {
        ...options,
        headers,
      });

      console.log("📡 Response status:", response.status);

      // Check if reauthorization is needed
      checkHeadersForReauthorization(response.headers, app);

      return response;
    } catch (error) {
      console.error("❌ Authenticated fetch error:", error);
      
      // If token error, redirect to auth
      if (error.message && error.message.includes("getSessionToken")) {
        redirectToAuth(app);
      }
      
      throw error;
    }
  };
}

/**
 * Check response headers for reauthorization requirement
 */
function checkHeadersForReauthorization(headers, app) {
  if (headers.get("X-Shopify-API-Request-Failure-Reauthorize") === "1") {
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
  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "https://bookify-itsh.onrender.com";
  
  // Get shop from URL params
  const shop = new URLSearchParams(window.location.search).get('shop');
  
  const fullAuthUrl = authUrl.startsWith("http")
    ? authUrl
    : `${BACKEND_URL}${authUrl}?shop=${shop}`;

  console.log('🔄 Redirecting to auth:', fullAuthUrl);

  if (app) {
    const redirect = Redirect.create(app);
    redirect.dispatch(Redirect.Action.REMOTE, fullAuthUrl);
  } else {
    window.location.href = fullAuthUrl;
  }
}