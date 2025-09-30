import { useAppBridge } from "@shopify/app-bridge-react";
import { getSessionToken } from "@shopify/app-bridge/utilities";
import { Redirect } from "@shopify/app-bridge/actions";

/**
 * A hook that returns an auth-aware fetch function.
 * This matches the browser's fetch API and adds Shopify authentication.
 */
export function useAuthenticatedFetch() {
  const app = useAppBridge();
  
  // 🔥 ADD THIS: Get your backend URL from environment variable
  const BACKEND_URL = "https://bookify-itsh.onrender.com";

  return async (uri, options = {}) => {
    try {
      // 🔥 ADD THIS: Convert relative URLs to absolute
      const fullUrl = uri.startsWith("http") ? uri : `${BACKEND_URL}${uri}`;
      console.log("🔐 Fetching:", fullUrl);

      // Get the session token from App Bridge
      const token = await getSessionToken(app);

      // Prepare headers with authorization
      const headers = {
        "Content-Type": "application/json",
        ...options.headers,
        Authorization: `Bearer ${token}`,
      };

      // Make the authenticated request - 🔥 USE fullUrl instead of uri
      const response = await fetch(fullUrl, {
        ...options,
        headers,
      });

      // Check if reauthorization is needed
      checkHeadersForReauthorization(response.headers, app);

      return response;
    } catch (error) {
      console.error("Authenticated fetch error:", error);
      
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
  // 🔥 UPDATE THIS: Use backend URL for auth redirect
  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "https://your-render-app.onrender.com";
  
  const fullAuthUrl = authUrl.startsWith("http")
    ? authUrl
    : authUrl.startsWith("/")
    ? `${BACKEND_URL}${authUrl}`
    : authUrl;

  if (app) {
    const redirect = Redirect.create(app);
    redirect.dispatch(Redirect.Action.REMOTE, fullAuthUrl);
  } else {
    window.location.href = fullAuthUrl;
  }
}