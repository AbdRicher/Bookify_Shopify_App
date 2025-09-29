import { useCallback } from "react";
import { AppProvider as PolarisAppProvider } from "@shopify/polaris";
import { Provider as AppBridgeProvider } from "@shopify/app-bridge-react"; // ✅ FIXED
import "@shopify/polaris/build/esm/styles.css";
import { getPolarisTranslations } from "../../utils/i18nUtils";
import { useNavigate } from "react-router-dom";

var VITE_SHOPIFY_API_KEY = "eebde75a5af1051a11d3a134bfa5837b";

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
 * Sets up the Polaris + App Bridge providers
 */
export function PolarisProvider({ children }) {
  const translations = getPolarisTranslations();

  const host = new URLSearchParams(window.location.search).get("host");

  const appBridgeConfig = {
    apiKey:VITE_SHOPIFY_API_KEY,
    host,
    forceRedirect: true,
  };

  console.log(
    "App Bridge config:",
    appBridgeConfig.apiKey,
    "host:",
    host
  );

  if (!appBridgeConfig.apiKey) {
    return (
      <div style={{ padding: "20px", color: "red" }}>
        Error: Shopify API Key not configured. Please check your
        environment variables.
      </div>
    );
  }

  return (
    <AppBridgeProvider config={appBridgeConfig}>
      <PolarisAppProvider i18n={translations} linkComponent={AppBridgeLink}>
        {children}
      </PolarisAppProvider>
    </AppBridgeProvider>
  );
}
