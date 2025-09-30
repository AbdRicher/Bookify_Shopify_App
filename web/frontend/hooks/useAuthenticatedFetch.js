import { useCallback } from "react";
import { getSessionToken } from "@shopify/app-bridge-utils";
import { Redirect } from "@shopify/app-bridge/actions";

/**
 * A hook that returns an auth-aware fetch function.
 * @returns {Function} A fetch function that includes authentication.
 */
export function useAuthenticatedFetch() {
  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "https://bookify-itsh.onrender.com";

  /**
   * Wait for App Bridge to initialize
   */
  const waitForAppBridge = useCallback(async (maxRetries = 10, delay = 200) => {
    for (let i = 0; i < maxRetries; i++) {
      if (window.__SHOPIFY_APP_BRIDGE__ && window.__APP_BRIDGE_READY__) {
        return window.__SHOPIFY_APP_BRIDGE__;
      }
      
      console.log(`⏳ Waiting for App Bridge (attempt ${i + 1}/${maxRetries})...`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
    
    throw new Error("App Bridge is not available after multiple retries");
  }, []);

  /**
   * The authenticated fetch function
   */
  return useCallback(async (uri, options = {}) => {
    // Ensure App Bridge is initialized
    let app;
    try {
      app = await waitForAppBridge();
    } catch (error) {
      console.error("❌ App Bridge not initialized:", error);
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
  }, [BACKEND_URL, waitForAppBridge]);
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

