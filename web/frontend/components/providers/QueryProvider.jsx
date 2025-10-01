import { useEffect } from "react";
import createApp from "@shopify/app-bridge";

const VITE_SHOPIFY_API_KEY = "eebde75a5af1051a11d3a134bfa5837b";

export function QueryProvider({ children }) {
  const host = new URLSearchParams(window.location.search).get("host");

  useEffect(() => {
    if (!VITE_SHOPIFY_API_KEY || !host) {
      return;
    }

    const config = {
      apiKey: VITE_SHOPIFY_API_KEY,
      host: host,
      forceRedirect: true,
    };

    try {
      // Initialize App Bridge and store it globally
      const app = createApp(config);
      window.__SHOPIFY_APP_BRIDGE__ = app;
      console.log("✅ App Bridge initialized in QueryProvider");
    } catch (error) {
      console.error("❌ Failed to initialize App Bridge:", error);
    }
  }, [host]);

  if (!VITE_SHOPIFY_API_KEY) {
    return (
      <div style={{ padding: "20px", color: "red" }}>
        ❌ Error: Shopify API Key not configured.
      </div>
    );
  }

  if (!host) {
    return (
      <div style={{ padding: "20px", color: "orange" }}>
        ⚠ Warning: Missing 'host' parameter.
        <br />
        This app must be loaded within Shopify Admin.
      </div>
    );
  }

  return <>{children}</>;
}