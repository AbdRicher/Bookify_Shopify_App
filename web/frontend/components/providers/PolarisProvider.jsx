import React, { useCallback, useEffect, useState } from "react";
import { AppProvider as PolarisAppProvider } from "@shopify/polaris";
import "@shopify/polaris/build/esm/styles.css";
import { getPolarisTranslations } from "../../utils/i18nUtils";
import { useNavigate } from "react-router-dom";
import { createApp } from "@shopify/app-bridge";

// Your API key from Shopify Partner Dashboard
const VITE_SHOPIFY_API_KEY = "eebde75a5af1051a11d3a134bfa5837b";

function AppBridgeLink({ url, children, external, ...rest }) {
  const navigate = useNavigate();
  
  const handleClick = useCallback((e) => {
    e.preventDefault();
    navigate(url);
  }, [url, navigate]);

  const IS_EXTERNAL_LINK_REGEX = /^(?:[a-z][a-z\d+.-]*:|\/\/)/;

  if (external || IS_EXTERNAL_LINK_REGEX.test(url)) {
    return (
      <a {...rest} href={url} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  }

  return (
    <a {...rest} href={url} onClick={handleClick}>
      {children}
    </a>
  );
}

/**
 * Sets up the Polaris provider with App Bridge integration
 */
export function PolarisProvider({ children }) {
  const translations = getPolarisTranslations();
  const host = new URLSearchParams(window.location.search).get("host");
  const [appBridgeReady, setAppBridgeReady] = useState(false);
  const [appBridgeError, setAppBridgeError] = useState(null);

  // Initialize App Bridge and store globally
  useEffect(() => {
    if (!VITE_SHOPIFY_API_KEY) {
      console.error("❌ Shopify API Key not configured");
      setAppBridgeError("Shopify API Key not configured");
      return;
    }

    if (!host) {
      console.warn("⚠️ Missing 'host' parameter");
      setAppBridgeError("Missing 'host' parameter");
      return;
    }

    // Prevent re-initialization
    if (window.__SHOPIFY_APP_BRIDGE__) {
      console.log("ℹ️ App Bridge already initialized");
      setAppBridgeReady(true);
      return;
    }

    const config = {
      apiKey: VITE_SHOPIFY_API_KEY,
      host: host,
      forceRedirect: true,
    };

    try {
      const app = createApp(config);
      window.__SHOPIFY_APP_BRIDGE__ = app;
      
      // Set a flag to indicate App Bridge is ready
      window.__APP_BRIDGE_READY__ = true;
      setAppBridgeReady(true);
      
      console.log("✅ App Bridge initialized successfully", app);
    } catch (error) {
      console.error("❌ Failed to initialize App Bridge:", error);
      setAppBridgeError(`Failed to initialize App Bridge: ${error.message}`);
    }
  }, [host]);

  // Show error if API key is missing
  if (appBridgeError === "Shopify API Key not configured") {
    return (
      <div style={{ padding: "20px", color: "red" }}>
        ❌ Error: Shopify API Key not configured.
        <br />
        Please check your environment variables.
      </div>
    );
  }

  // Show warning if host is missing
  if (appBridgeError === "Missing 'host' parameter") {
    return (
      <div style={{ padding: "20px", color: "orange" }}>
        ⚠️ Warning: Missing 'host' parameter.
        <br />
        This app must be loaded within Shopify Admin.
        <br />
        <small>Current URL: {window.location.href}</small>
      </div>
    );
  }

  // Show generic error
  if (appBridgeError && !appBridgeError.includes("host") && !appBridgeError.includes("API Key")) {
    return (
      <div style={{ padding: "20px", color: "red" }}>
        ❌ Error initializing App Bridge: {appBridgeError}
      </div>
    );
  }

  return (
    <PolarisAppProvider i18n={translations} linkComponent={AppBridgeLink}>
      {appBridgeReady ? (
        children
      ) : (
        <div style={{ padding: "20px", textAlign: "center" }}>
          <p>Initializing app...</p>
        </div>
      )}
    </PolarisAppProvider>
  );
}

export default PolarisProvider;