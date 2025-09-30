import { useCallback } from "react";
import { getSessionToken } from "@shopify/app-bridge-utils";
import { Redirect } from "@shopify/app-bridge/actions";

export function useAuthenticatedFetch() {
  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "https://bookify-itsh.onrender.com";

  return useCallback(async (uri, options = {}) => {
    const app = window.__SHOPIFY_APP_BRIDGE__;
    
    if (!app) {
      console.error("❌ App Bridge not available");
      throw new Error("App Bridge not initialized");
    }

    try {
      const fullUrl = uri.startsWith("http") ? uri : `${BACKEND_URL}${uri}`;
      console.log("🔐 Fetching:", fullUrl);

      // Get the session token from App Bridge
      const token = await getSessionToken(app);
      console.log("✅ Session token obtained", {
        tokenLength: token?.length,
        tokenPreview: token ? `${token.substring(0, 20)}...` : 'No token'
      });

      if (!token) {
        throw new Error("No session token received from App Bridge");
      }

      // Prepare headers with authorization
      const headers = {
        "Content-Type": "application/json",
        ...options.headers,
        Authorization: `Bearer ${token}`,
      };

      console.log("📤 Request details:", {
        url: fullUrl,
        method: options.method || 'GET',
        headers: { ...headers, Authorization: 'Bearer ***' } // Hide actual token
      });

      const response = await fetch(fullUrl, {
        ...options,
        headers,
        credentials: 'include'
      });

      console.log("📡 Response received:", {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok,
        url: response.url
      });

      // If we get a 403, let's see what the server says
      if (response.status === 403) {
        const errorText = await response.text();
        console.error("❌ 403 Forbidden details:", errorText);
        
        // Try to parse as JSON if possible
        try {
          const errorJson = JSON.parse(errorText);
          throw new Error(`Authentication failed: ${JSON.stringify(errorJson)}`);
        } catch {
          throw new Error(`Authentication failed: ${errorText || 'No details provided'}`);
        }
      }

      // Check if reauthorization is needed
      if (response.headers.get("X-Shopify-API-Request-Failure-Reauthorize") === "1") {
        const authUrlHeader = response.headers.get("X-Shopify-API-Request-Failure-Reauthorize-Url") || "/api/auth";
        console.log('🔄 Reauthorization required, redirecting to:', authUrlHeader);
        redirectToAuth(app, authUrlHeader);
        return;
      }

      // If response is not OK, throw error
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      return response;

    } catch (error) {
      console.error("❌ Authenticated fetch error:", {
        message: error.message,
        name: error.name,
        stack: error.stack
      });
      
      // If token error, redirect to auth
      if (error.message && error.message.includes("getSessionToken")) {
        redirectToAuth(app);
      }
      
      throw error;
    }
  }, [BACKEND_URL]);
}

function redirectToAuth(app, authUrl = "/api/auth") {
  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "https://bookify-itsh.onrender.com";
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