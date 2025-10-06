// src/components/providers/QueryProvider.jsx
import { useEffect, useState } from "react";
import createApp from "@shopify/app-bridge";

const VITE_SHOPIFY_API_KEY =import.meta.env.VITE_SHOPIFY_API_KEY
console.log("VITE_SHOPIFY_API_KEY in QueryProvider", VITE_SHOPIFY_API_KEY);

export function QueryProvider({ children }) {
  const [isReady, setIsReady] = useState(false);
  const host = new URLSearchParams(window.location.search).get("host");

  useEffect(() => {
    if (!VITE_SHOPIFY_API_KEY || !host) {
      return;
    }

    try {
      const config = {
        apiKey: VITE_SHOPIFY_API_KEY,
        host,
        forceRedirect: true,
      };

      // Initialize App Bridge and put it on the window so other code (hook) can access it
      const appInstance = createApp(config);
      // window global is the simplest way to share the instance in a project not using Provider
      window.__SHOPIFY_APP_BRIDGE__ = appInstance;

      setIsReady(true);
      // console.log("App Bridge initialized in QueryProvider");
    } catch (error) {
      console.error("Failed to initialize App Bridge:", error);
    }
  }, [host]);

  if (!VITE_SHOPIFY_API_KEY) {
    return <div style={{ padding: 20, color: "red" }}>❌ Error: VITE_SHOPIFY_API_KEY not set.</div>;
  }

  if (!host) {
    return (
      <div style={{ padding: 20, color: "orange" }}>
        ⚠ Missing 'host' parameter — open the app from Shopify Admin (Apps → your app).
      </div>
    );
  }

  if (!isReady) {
    return (
      <div style={{ padding: 20, textAlign: "center" }}>
        <p>Loading App Bridge...</p>
      </div>
    );
  }

  return <>{children}</>;
}
