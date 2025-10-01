// import { createContext, useContext, useEffect, useState } from "react";
// import createApp from "@shopify/app-bridge";

// const VITE_SHOPIFY_API_KEY = "eebde75a5af1051a11d3a134bfa5837b";

// // Create context for App Bridge
// const AppBridgeContext = createContext(null);

// export function QueryProvider({ children }) {
//   const [app, setApp] = useState(null);
//   const [isReady, setIsReady] = useState(false);
//   const host = new URLSearchParams(window.location.search).get("host");

//   useEffect(() => {
//     if (!VITE_SHOPIFY_API_KEY || !host) {
//       return;
//     }

//     const config = {
//       apiKey: VITE_SHOPIFY_API_KEY,
//       host: host,
//       forceRedirect: true,
//     };

//     try {
//       // Initialize App Bridge
//       const appInstance = createApp(config);
//       setApp(appInstance);
//       window.__SHOPIFY_APP_BRIDGE__ = appInstance;
//       setIsReady(true);
//       console.log("✅ App Bridge initialized in QueryProvider");
//     } catch (error) {
//       console.error("❌ Failed to initialize App Bridge:", error);
//     }
//   }, [host]);

//   if (!VITE_SHOPIFY_API_KEY) {
//     return (
//       <div style={{ padding: "20px", color: "red" }}>
//         ❌ Error: Shopify API Key not configured.
//       </div>
//     );
//   }

//   if (!host) {
//     return (
//       <div style={{ padding: "20px", color: "orange" }}>
//         ⚠ Warning: Missing 'host' parameter.
//         <br />
//         This app must be loaded within Shopify Admin.
//       </div>
//     );
//   }

//   // Wait for App Bridge to initialize before rendering children
//   if (!isReady) {
//     return (
//       <div style={{ padding: "20px", textAlign: "center" }}>
//         <p>Loading App Bridge...</p>
//       </div>
//     );
//   }

//   return (
//     <AppBridgeContext.Provider value={app}>
//       {children}
//     </AppBridgeContext.Provider>
//   );
// }

// // Custom hook to access App Bridge
// export function useAppBridge() {
//   const app = useContext(AppBridgeContext);
//   if (!app) {
//     throw new Error("useAppBridge must be used within QueryProvider");
//   }
//   return app;
// }

// src/components/QueryProvider.jsx
import { useMemo } from "react";
import { Provider as AppBridgeProvider } from "@shopify/app-bridge-react";

const VITE_SHOPIFY_API_KEY = "eebde75a5af1051a11d3a134bfa5837b";

export function QueryProvider({ children }) {
  // Host must be passed by Shopify when the app is loaded in the Admin iframe:
  // e.g. https://your-app-url/?host=...&shop=...
  const host = new URLSearchParams(window.location.search).get("host");

  if (!VITE_SHOPIFY_API_KEY) {
    return (
      <div style={{ padding: 20, color: "red" }}>
        ❌ Error: VITE_SHOPIFY_API_KEY is not set in your frontend environment.
      </div>
    );
  }

  if (!host) {
    // This indicates the app was opened outside of Shopify admin or host param
    return (
      <div style={{ padding: 20, color: "orange" }}>
        ⚠️ Missing `host` parameter. This app must be loaded inside Shopify Admin.
        <div style={{ marginTop: 8 }}>
          Try opening the app from Shopify Admin  Apps  Your app.
        </div>
      </div>
    );
  }

  // config passed to AppBridge Provider
  const config = useMemo(
    () => ({
      apiKey: VITE_SHOPIFY_API_KEY,
      host,
      forceRedirect: true,
    }),
    [host]
  );

  return <AppBridgeProvider config={config}>{children}</AppBridgeProvider>;
}
