import { useCallback } from "react";
import { AppProvider as PolarisAppProvider } from "@shopify/polaris";
import "@shopify/polaris/build/esm/styles.css";
import { getPolarisTranslations } from "../../utils/i18nUtils";
import { useNavigate } from "react-router-dom";

const VITE_SHOPIFY_API_KEY = "eebde75a5af1051a11d3a134bfa5837b";

// Debug: Log what's available in the package
console.log("AppBridgeReact exports:", Object.keys(AppBridgeReact));
console.log("AppProvider:", AppBridgeReact.AppProvider);
console.log("Provider:", AppBridgeReact.Provider);

function AppBridgeLink({ url, children, external, ...rest }) {
  const navigate = useNavigate();
  const handleClick = useCallback(() => {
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
    <a {...rest} onClick={handleClick}>
      {children}
    </a>
  );
}

/**
 * Sets up the Polaris provider WITHOUT App Bridge Provider
 * For @shopify/app-bridge-react@3.7.7, the provider may be set up differently
 */
export function PolarisProvider({ children }) {
  const translations = getPolarisTranslations();
  const host = new URLSearchParams(window.location.search).get("host");

  // Validate API Key
  if (!VITE_SHOPIFY_API_KEY) {
    return (
      <div style={{ padding: "20px", color: "red" }}>
        Error: Shopify API Key not configured. Please check your environment variables.
      </div>
    );
  }

  console.log("Polaris Provider initialized with host:", host);

  const polarisConfig = {
    apiKey: VITE_SHOPIFY_API_KEY,
    host: host,
    forceRedirect: true,
  };

  return (
    <PolarisAppProvider 
      i18n={translations} 
      linkComponent={AppBridgeLink}
    >
      {children}
    </PolarisAppProvider>
  );
}