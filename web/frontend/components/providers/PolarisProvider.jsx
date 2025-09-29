import { useCallback } from "react";
import { AppProvider } from "@shopify/polaris";
import { AppBridgeProvider } from "@shopify/app-bridge-react"; // ✅ FIXED
import "@shopify/polaris/build/esm/styles.css";
import { getPolarisTranslations } from "../../utils/i18nUtils";
import { useNavigate } from "react-router-dom";

function AppBridgeLink({ url, children, external, ...rest }) {
  const navigate = useNavigate();
  const handleClick = useCallback(() => navigate(url), [url]);

  const IS_EXTERNAL_LINK_REGEX = /^(?:[a-z][a-z\d+.-]*:|\/\/)/;

  if (external || IS_EXTERNAL_LINK_REGEX.test(url)) {
    return (
      <a {...rest} href={url} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  }

  return (
    <a {...rest} onClick={handleClick}>
      {children}
    </a>
  );
}

/**
 * Sets up the AppProvider from Polaris with App Bridge integration.
 */
export function PolarisProvider({ children }) {
  const translations = getPolarisTranslations();

  // Get host from URL query parameters
  const host = new URLSearchParams(window.location.search).get("host");

  // App Bridge configuration
  const appBridgeConfig = {
    apiKey: process.env.SHOPIFY_API_KEY,
    host: host,
    forceRedirect: true,
  };

  console.log("Log in the AppBridgeProvider.jsx see it load the API key",process.env.SHOPIFY_API_KEY)

  if (!appBridgeConfig.apiKey) {
    console.error("VITE_SHOPIFY_API_KEY is not set in environment variables");
    return (
      <div style={{ padding: "20px", color: "red" }}>
        Error: Shopify API Key not configured. Please check your environment variables.
      </div>
    );
  }

  return (
    <AppBridgeProvider config={appBridgeConfig}>
      <AppProvider i18n={translations} linkComponent={AppBridgeLink}>
        {children}
      </AppProvider>
    </AppBridgeProvider>
  );
}
